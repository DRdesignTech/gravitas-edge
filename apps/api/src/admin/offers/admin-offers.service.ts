import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OfferPricingMode, OfferType, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../../audit/audit.service';
import {
  buildPaginationMeta,
  buildPaginationParams,
  PaginatedResult,
} from '../../common/pagination/pagination.util';
import {
  normalizeOfferCode,
  OFFER_COUNTED_PAYMENT_STATUSES,
  serializeBundleOffer,
} from '../../subscriptions/bundle-offer.util';
import { CreateOfferDto } from './dto/create-offer.dto';
import { UpdateOfferDto } from './dto/update-offer.dto';
import { QueryOffersDto } from './dto/query-offers.dto';

const OFFER_INCLUDE = {
  vaults: {
    select: { vaultId: true },
  },
} as const;

@Injectable()
export class AdminOffersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async list(query: QueryOffersDto): Promise<PaginatedResult<any>> {
    const params = buildPaginationParams(query.page, query.limit ?? 50);
    const where: Prisma.BundleOfferWhereInput = { deletedAt: null };

    if (query.type && query.type !== 'ALL') {
      where.type = query.type as OfferType;
    }
    if (query.status === 'ACTIVE') {
      where.isActive = true;
    } else if (query.status === 'INACTIVE') {
      where.isActive = false;
    }
    if (query.search) {
      const term = query.search.trim();
      if (term) {
        where.OR = [
          { title: { contains: term, mode: 'insensitive' } },
          { code: { contains: term, mode: 'insensitive' } },
          { subtitle: { contains: term, mode: 'insensitive' } },
        ];
      }
    }

    const [items, totalItems] = await this.prisma.$transaction([
      this.prisma.bundleOffer.findMany({
        where,
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        skip: params.skip,
        take: params.limit,
        include: OFFER_INCLUDE,
      }),
      this.prisma.bundleOffer.count({ where }),
    ]);

    const usageMap = await this.getUsageCounts(items.map((o) => o.id));
    const normalized = items.map((o) => serializeBundleOffer(o, usageMap.get(o.id) ?? 0));

    return buildPaginationMeta(normalized, totalItems, params);
  }

  async findOne(id: string) {
    const offer = await this.findOfferOrThrow(id);
    const usageMap = await this.getUsageCounts([id]);
    return serializeBundleOffer(offer, usageMap.get(id) ?? 0);
  }

  async create(dto: CreateOfferDto, adminUserId: string, ipAddress?: string) {
    const vaultIds = [...new Set(dto.vaultIds)];
    const minVaults =
      dto.type === OfferType.PICK_N_BUNDLE
        ? Math.max(2, dto.minVaults ?? 2)
        : Math.max(1, dto.minVaults ?? (dto.type === OfferType.FIXED_BUNDLE ? 2 : 1));
    const maxVaults =
      dto.type === OfferType.FIXED_BUNDLE ? vaultIds.length : (dto.maxVaults ?? null);

    this.validateOfferRules({
      type: dto.type,
      pricingMode: dto.pricingMode,
      bundlePrice: dto.bundlePrice ?? null,
      discountValue: dto.discountValue ?? null,
      minVaults,
      maxVaults,
      vaultIds,
      validFrom: dto.validFrom ?? null,
      validUntil: dto.validUntil ?? null,
    });

    await this.assertActiveVaultsExist(vaultIds);

    const code = normalizeOfferCode(dto.code);
    const created = await this.prisma.$transaction(async (tx) => {
      if (code) {
        await this.resolveCodeUniqueness(tx, code);
      }

      const offer = await tx.bundleOffer.create({
        data: {
          title: dto.title.trim(),
          code,
          subtitle: dto.subtitle?.trim() || null,
          badgeText: dto.badgeText?.trim() || null,
          type: dto.type,
          pricingMode: dto.pricingMode,
          bundlePrice:
            dto.pricingMode === OfferPricingMode.FIXED_PRICE ? Number(dto.bundlePrice) : null,
          discountValue:
            dto.pricingMode !== OfferPricingMode.FIXED_PRICE ? Number(dto.discountValue) : null,
          currency: (dto.currency || 'INR').toUpperCase(),
          durationDays: dto.durationDays ?? 30,
          minVaults,
          maxVaults,
          validFrom: dto.validFrom ? new Date(dto.validFrom) : null,
          validUntil: dto.validUntil ? new Date(dto.validUntil) : null,
          usageLimit: dto.usageLimit ?? null,
          perUserUsageLimit: Math.max(1, dto.perUserUsageLimit ?? 1),
          allowCouponStacking: dto.allowCouponStacking ?? false,
          isFeatured: dto.isFeatured ?? false,
          isActive: dto.isActive ?? true,
        },
      });

      if (vaultIds.length > 0) {
        await tx.bundleOfferVault.createMany({
          data: vaultIds.map((vaultId) => ({ offerId: offer.id, vaultId })),
        });
      }

      return tx.bundleOffer.findUniqueOrThrow({
        where: { id: offer.id },
        include: OFFER_INCLUDE,
      });
    });

    await this.audit.record({
      action: 'OFFER_CREATED',
      entityType: 'BundleOffer',
      entityId: created.id,
      adminUserId,
      ipAddress,
      details: {
        title: created.title,
        code: created.code,
        type: created.type,
        pricingMode: created.pricingMode,
        vaultCount: vaultIds.length,
      },
    });

    return serializeBundleOffer(created, 0);
  }

  async update(id: string, dto: UpdateOfferDto, adminUserId: string, ipAddress?: string) {
    const current = await this.findOfferOrThrow(id);

    const nextType = dto.type ?? current.type;
    const nextPricingMode = dto.pricingMode ?? current.pricingMode;
    const nextVaultIds = dto.vaultIds
      ? [...new Set(dto.vaultIds)]
      : current.vaults.map((v) => v.vaultId);
    const nextMinVaults =
      dto.minVaults !== undefined
        ? dto.minVaults
        : nextType === OfferType.PICK_N_BUNDLE
          ? Math.max(2, current.minVaults)
          : Math.max(1, nextType === OfferType.FIXED_BUNDLE ? 2 : 1);
    const nextMaxVaults =
      nextType === OfferType.FIXED_BUNDLE
        ? nextVaultIds.length
        : dto.maxVaults !== undefined
          ? dto.maxVaults
          : current.maxVaults;

    const nextBundlePrice =
      nextPricingMode === OfferPricingMode.FIXED_PRICE
        ? dto.bundlePrice !== undefined
          ? dto.bundlePrice
          : current.bundlePrice != null
            ? Number(current.bundlePrice)
            : null
        : null;

    const nextDiscountValue =
      nextPricingMode !== OfferPricingMode.FIXED_PRICE
        ? dto.discountValue !== undefined
          ? dto.discountValue
          : current.discountValue != null
            ? Number(current.discountValue)
            : null
        : null;

    const nextValidFrom =
      dto.validFrom !== undefined
        ? dto.validFrom
        : current.validFrom
          ? current.validFrom.toISOString()
          : null;
    const nextValidUntil =
      dto.validUntil !== undefined
        ? dto.validUntil
        : current.validUntil
          ? current.validUntil.toISOString()
          : null;

    this.validateOfferRules({
      type: nextType,
      pricingMode: nextPricingMode,
      bundlePrice: nextBundlePrice,
      discountValue: nextDiscountValue,
      minVaults: nextMinVaults,
      maxVaults: nextMaxVaults,
      vaultIds: nextVaultIds,
      validFrom: nextValidFrom,
      validUntil: nextValidUntil,
    });

    if (dto.vaultIds !== undefined) {
      await this.assertActiveVaultsExist(nextVaultIds);
    }

    const nextCode =
      dto.code !== undefined ? normalizeOfferCode(dto.code) : current.code;

    const updated = await this.prisma.$transaction(async (tx) => {
      if (nextCode && nextCode !== current.code) {
        await this.resolveCodeUniqueness(tx, nextCode, id);
      }

      await tx.bundleOffer.update({
        where: { id },
        data: {
          title: dto.title !== undefined ? dto.title.trim() : undefined,
          code: dto.code !== undefined ? nextCode : undefined,
          subtitle: dto.subtitle !== undefined ? dto.subtitle?.trim() || null : undefined,
          badgeText: dto.badgeText !== undefined ? dto.badgeText?.trim() || null : undefined,
          type: dto.type,
          pricingMode: dto.pricingMode,
          bundlePrice: nextBundlePrice,
          discountValue: nextDiscountValue,
          currency: dto.currency ? dto.currency.toUpperCase() : undefined,
          durationDays: dto.durationDays,
          minVaults: nextMinVaults,
          maxVaults: nextMaxVaults,
          validFrom:
            dto.validFrom !== undefined
              ? dto.validFrom
                ? new Date(dto.validFrom)
                : null
              : undefined,
          validUntil:
            dto.validUntil !== undefined
              ? dto.validUntil
                ? new Date(dto.validUntil)
                : null
              : undefined,
          usageLimit: dto.usageLimit !== undefined ? dto.usageLimit : undefined,
          perUserUsageLimit:
            dto.perUserUsageLimit !== undefined
              ? Math.max(1, dto.perUserUsageLimit)
              : undefined,
          allowCouponStacking: dto.allowCouponStacking,
          isFeatured: dto.isFeatured,
          isActive: dto.isActive,
        },
      });

      if (dto.vaultIds !== undefined) {
        await tx.bundleOfferVault.deleteMany({ where: { offerId: id } });
        if (nextVaultIds.length > 0) {
          await tx.bundleOfferVault.createMany({
            data: nextVaultIds.map((vaultId) => ({ offerId: id, vaultId })),
          });
        }
      }

      return tx.bundleOffer.findUniqueOrThrow({
        where: { id },
        include: OFFER_INCLUDE,
      });
    });

    await this.audit.record({
      action: 'OFFER_UPDATED',
      entityType: 'BundleOffer',
      entityId: id,
      adminUserId,
      ipAddress,
      details: { changes: dto as unknown as Prisma.InputJsonObject },
    });

    const usageMap = await this.getUsageCounts([id]);
    return serializeBundleOffer(updated, usageMap.get(id) ?? 0);
  }

  async remove(id: string, adminUserId: string, ipAddress?: string) {
    const current = await this.findOfferOrThrow(id);
    await this.prisma.bundleOffer.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });

    await this.audit.record({
      action: 'OFFER_DELETED',
      entityType: 'BundleOffer',
      entityId: id,
      adminUserId,
      ipAddress,
      details: { title: current.title, code: current.code },
    });

    return { message: 'Offer deleted successfully' };
  }

  private async findOfferOrThrow(id: string) {
    const offer = await this.prisma.bundleOffer.findFirst({
      where: { id, deletedAt: null },
      include: OFFER_INCLUDE,
    });
    if (!offer) {
      throw new NotFoundException('Bundle offer not found');
    }
    return offer;
  }

  private async assertActiveVaultsExist(vaultIds: string[]) {
    if (vaultIds.length === 0) return;
    const found = await this.prisma.vault.findMany({
      where: { id: { in: vaultIds }, deletedAt: null, status: 'ACTIVE' },
      select: { id: true },
    });
    if (found.length !== vaultIds.length) {
      throw new BadRequestException('One or more selected vaults are missing or inactive');
    }
  }

  private validateOfferRules(input: {
    type: OfferType;
    pricingMode: OfferPricingMode;
    bundlePrice: number | null;
    discountValue: number | null;
    minVaults: number;
    maxVaults: number | null;
    vaultIds: string[];
    validFrom: string | null;
    validUntil: string | null;
  }) {
    if (input.type !== OfferType.PROMO_DISCOUNT && input.vaultIds.length < 2) {
      throw new BadRequestException('Select at least 2 vaults for a bundle offer');
    }
    if (input.type === OfferType.PROMO_DISCOUNT && input.vaultIds.length < 1) {
      throw new BadRequestException('Select at least 1 vault for a promotional offer');
    }

    if (input.type === OfferType.PICK_N_BUNDLE) {
      if (input.minVaults < 2) {
        throw new BadRequestException('Pick Any N Vaults requires minVaults >= 2');
      }
      if (input.maxVaults !== null && input.maxVaults < input.minVaults) {
        throw new BadRequestException('maxVaults cannot be less than minVaults');
      }
      if (input.vaultIds.length < input.minVaults) {
        throw new BadRequestException(
          `Eligible vaults pool must contain at least ${input.minVaults} vaults`,
        );
      }
    }

    if (input.pricingMode === OfferPricingMode.FIXED_PRICE) {
      if (input.bundlePrice == null || !Number.isFinite(input.bundlePrice) || input.bundlePrice < 1) {
        throw new BadRequestException('Enter a valid bundle price');
      }
    } else {
      if (
        input.discountValue == null ||
        !Number.isFinite(input.discountValue) ||
        input.discountValue <= 0
      ) {
        throw new BadRequestException('Enter a valid discount value');
      }
      if (
        input.pricingMode === OfferPricingMode.PERCENTAGE_DISCOUNT &&
        input.discountValue > 95
      ) {
        throw new BadRequestException('Percentage discount cannot exceed 95%');
      }
    }

    if (input.validFrom && input.validUntil) {
      if (new Date(input.validUntil) <= new Date(input.validFrom)) {
        throw new BadRequestException('validUntil must be after validFrom');
      }
    }
  }

  private async resolveCodeUniqueness(
    tx: Prisma.TransactionClient,
    code: string,
    excludeId?: string,
  ) {
    const existing = await tx.bundleOffer.findFirst({
      where: {
        code: { equals: code, mode: 'insensitive' },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true, deletedAt: true },
    });
    if (!existing) return;
    if (!existing.deletedAt) {
      throw new ConflictException(`An offer with code "${code}" already exists`);
    }
    // Free up code from soft-deleted archive so admins can reuse memorable codes safely.
    await tx.bundleOffer.update({
      where: { id: existing.id },
      data: { code: `${code}__ARCHIVED_${Date.now()}` },
    });
  }

  private async getUsageCounts(offerIds: string[]): Promise<Map<string, number>> {
    const map = new Map<string, number>();
    if (offerIds.length === 0) return map;
    const grouped = await this.prisma.bundleOfferRedemption.groupBy({
      by: ['offerId'],
      where: {
        offerId: { in: offerIds },
        payment: { status: { in: OFFER_COUNTED_PAYMENT_STATUSES } },
      },
      _count: { _all: true },
    });
    for (const row of grouped) {
      map.set(row.offerId, row._count._all);
    }
    return map;
  }
}
