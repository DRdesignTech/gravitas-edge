import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OfferType, PaymentStatus } from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RazorpayService } from '../payments/razorpay.service';
import { PurchaseBundleDto } from './dto/purchase-bundle.dto';
import {
  computeBundlePrice,
  OFFER_COUNTED_PAYMENT_STATUSES,
  OfferVaultPricePoint,
  resolveOfferPricingForCurrency,
  serializeBundleOffer,
} from './bundle-offer.util';

@Injectable()
export class OffersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly razorpayService: RazorpayService,
  ) {}

  /**
   * Public catalog of active, non-expired, non-exhausted bundle offers.
   * Never creates or returns hardcoded dummy offers.
   */
  async listPublicOffers() {
    const now = new Date();
    const rows = await this.prisma.bundleOffer.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        AND: [
          { OR: [{ validFrom: null }, { validFrom: { lte: now } }] },
          { OR: [{ validUntil: null }, { validUntil: { gte: now } }] },
        ],
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      include: {
        vaults: {
          where: { vault: { deletedAt: null, status: 'ACTIVE' } },
          select: { vaultId: true },
        },
        currencyPrices: {
          orderBy: { currency: 'asc' },
        },
      },
    });

    const offerIds = rows.map((r) => r.id);
    const usageMap = new Map<string, number>();
    if (offerIds.length > 0) {
      const grouped = await this.prisma.bundleOfferRedemption.groupBy({
        by: ['offerId'],
        where: {
          offerId: { in: offerIds },
          payment: { status: { in: OFFER_COUNTED_PAYMENT_STATUSES } },
        },
        _count: { _all: true },
      });
      for (const g of grouped) {
        usageMap.set(g.offerId, g._count._all);
      }
    }

    return rows
      .filter((o) => {
        if (o.usageLimit != null && (usageMap.get(o.id) ?? 0) >= o.usageLimit) {
          return false;
        }
        return o.type === OfferType.PROMO_DISCOUNT ? o.vaults.length >= 1 : o.vaults.length >= 2;
      })
      .map((o) => serializeBundleOffer(o, usageMap.get(o.id) ?? 0));
  }

  /**
   * Start a server-authoritative bundle purchase:
   * locks the BundleOffer row, validates active window & limits, verifies
   * selected vaults, recomputes pricing strictly from DB plans, creates a
   * Razorpay Order + Payment + BundleOfferRedemption inside one transaction.
   */
  async purchaseBundle(userId: string, dto: PurchaseBundleDto) {
    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const found = await tx.bundleOffer.findFirst({
        where: { id: dto.offerId, deletedAt: null },
        select: { id: true },
      });
      if (!found) {
        throw new NotFoundException('Bundle offer not found');
      }

      await tx.$queryRaw`SELECT "id" FROM "BundleOffer" WHERE "id" = ${found.id} FOR UPDATE`;

      const offer = await tx.bundleOffer.findFirst({
        where: { id: found.id, deletedAt: null },
        include: {
          currencyPrices: {
            orderBy: { currency: 'asc' },
          },
          vaults: {
            where: { vault: { deletedAt: null, status: 'ACTIVE' } },
            include: {
              vault: {
                select: {
                  id: true,
                  name: true,
                  plans: {
                    where: { plan: { deletedAt: null, isActive: true } },
                    include: {
                      plan: {
                        include: {
                          currencyPrices: { orderBy: { currency: 'asc' } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!offer || !offer.isActive) {
        throw new BadRequestException('This bundle offer is no longer active');
      }
      if (offer.validFrom && now < offer.validFrom) {
        throw new BadRequestException('This bundle offer is not active yet');
      }
      if (offer.validUntil && now > offer.validUntil) {
        throw new BadRequestException('This bundle offer has expired');
      }

      const [totalUsed, userUsed] = await Promise.all([
        tx.bundleOfferRedemption.count({
          where: {
            offerId: offer.id,
            payment: { status: { in: OFFER_COUNTED_PAYMENT_STATUSES } },
          },
        }),
        tx.bundleOfferRedemption.count({
          where: {
            offerId: offer.id,
            userId,
            payment: { status: { in: OFFER_COUNTED_PAYMENT_STATUSES } },
          },
        }),
      ]);

      if (offer.usageLimit != null && totalUsed >= offer.usageLimit) {
        throw new ConflictException('This bundle offer has reached its usage limit');
      }
      if (userUsed >= offer.perUserUsageLimit) {
        throw new ConflictException('You have reached the usage limit for this bundle offer');
      }

      // Close out any prior unpaid CREATED sessions for this user+offer so abandoned
      // checkouts never block retrying payment before completion.
      await tx.payment.updateMany({
        where: {
          userId,
          offerId: offer.id,
          status: PaymentStatus.CREATED,
        },
        data: {
          status: PaymentStatus.FAILED,
          webhookEvent: 'checkout.superseded',
        },
      });

      const eligibleVaultMap = new Map(offer.vaults.map((v) => [v.vaultId, v.vault]));
      let targetVaultIds: string[] = [];

      if (offer.type === OfferType.PICK_N_BUNDLE) {
        const requested = [...new Set(dto.selectedVaultIds ?? [])];
        const minReq = Math.max(2, offer.minVaults || 2);
        if (requested.length < minReq) {
          throw new BadRequestException(
            `Please select at least ${minReq} vaults for this bundle offer`,
          );
        }
        if (offer.maxVaults != null && requested.length > offer.maxVaults) {
          throw new BadRequestException(
            `You can select at most ${offer.maxVaults} vaults for this bundle offer`,
          );
        }
        for (const vid of requested) {
          if (!eligibleVaultMap.has(vid)) {
            throw new BadRequestException(
              'One or more selected vaults are not eligible for this offer',
            );
          }
        }
        targetVaultIds = requested;
      } else {
        targetVaultIds = offer.vaults.map((v) => v.vaultId);
        if (dto.selectedVaultIds && dto.selectedVaultIds.length > 0) {
          const requestedSet = new Set(dto.selectedVaultIds);
          const allEligible = targetVaultIds.every((id) => requestedSet.has(id));
          if (!allEligible || requestedSet.size !== targetVaultIds.length) {
            throw new BadRequestException('Selected vaults must match this fixed bundle offer');
          }
        }
        const minRequired = offer.type === OfferType.FIXED_BUNDLE ? 2 : 1;
        if (targetVaultIds.length < minRequired) {
          throw new BadRequestException('Bundle offer does not have enough active vaults');
        }
      }

      if (dto.durationDays !== undefined && dto.durationDays !== offer.durationDays) {
        throw new BadRequestException(
          `This offer is valid strictly for ${offer.durationDays} days`,
        );
      }
      const requestedDurationDays = offer.durationDays;

      const resolvedOfferCurrency = resolveOfferPricingForCurrency(offer, dto.currency);
      const targetCurrency = resolvedOfferCurrency.currency;

      const resolvePlanAmountForCurrency = (plan: any): number => {
        const cp = (plan.currencyPrices ?? []).find(
          (row: any) => row.currency.toUpperCase() === targetCurrency,
        );
        if (cp) return Number(cp.price);
        if ((plan.currency || '').toUpperCase() === targetCurrency) return Number(plan.price);
        const usdCp = (plan.currencyPrices ?? []).find(
          (row: any) => row.currency.toUpperCase() === 'USD',
        );
        if (usdCp) return Number(usdCp.price);
        return Number(plan.price);
      };

      const vaultPricePoints: OfferVaultPricePoint[] = targetVaultIds.map((vid) => {
        const vault = eligibleVaultMap.get(vid)!;
        const activePlans = vault.plans
          .map((pv) => pv.plan)
          .sort((a, b) => a.durationDays - b.durationDays);
        if (activePlans.length === 0) {
          throw new BadRequestException(`No active pricing plan found for vault "${vault.name}"`);
        }
        const exactPlan =
          activePlans.find((p) => p.durationDays === requestedDurationDays) ?? activePlans[0];
        const basePlan =
          activePlans.find((p) => p.durationDays === offer.durationDays) ?? activePlans[0];

        return {
          vaultId: vault.id,
          vaultName: vault.name,
          unitPrice: resolvePlanAmountForCurrency(exactPlan),
          baseDurationUnitPrice: resolvePlanAmountForCurrency(basePlan),
          currency: targetCurrency,
        };
      });

      const computed = computeBundlePrice(
        {
          pricingMode: offer.pricingMode,
          bundlePrice: resolvedOfferCurrency.bundlePrice,
          discountValue: resolvedOfferCurrency.discountValue,
          durationDays: offer.durationDays,
          currency: targetCurrency,
        },
        vaultPricePoints,
        requestedDurationDays,
      );

      if (computed.finalPrice <= 0) {
        throw new BadRequestException('Calculated bundle price must be greater than zero');
      }

      const vaultNames = vaultPricePoints.map((v) => v.vaultName);
      const vaultDisplay = vaultNames.join(' + ');

      const order = await this.razorpayService.createOrder({
        amount: computed.finalPrice,
        currency: computed.currency,
        receipt: `bundle_${randomUUID().replace(/-/g, '')}`,
        notes: {
          kind: 'BUNDLE_OFFER',
          userId,
          offerId: offer.id,
          vaultCount: String(targetVaultIds.length),
          durationDays: String(requestedDurationDays),
        },
      });

      const payment = await tx.payment.create({
        data: {
          userId,
          offerId: offer.id,
          amount: computed.finalPrice,
          currency: computed.currency,
          status: 'CREATED',
          razorpayOrderId: order.id,
          metadata: {
            kind: 'BUNDLE_OFFER',
            offerId: offer.id,
            offerTitle: offer.title,
            offerCode: offer.code ?? null,
            planName: offer.title,
            vaultId: targetVaultIds[0],
            vaultName: vaultDisplay,
            vaultIds: targetVaultIds,
            vaultNames,
            durationDays: requestedDurationDays,
            originalAmount: computed.individualTotal,
            discountAmount: computed.discountAmount,
            allowCouponStacking: offer.allowCouponStacking,
            recurring: false,
          },
        },
      });

      await tx.bundleOfferRedemption.create({
        data: {
          offerId: offer.id,
          userId,
          paymentId: payment.id,
          selectedVaultIds: targetVaultIds,
          durationDays: requestedDurationDays,
          originalAmount: computed.individualTotal,
          discountAmount: computed.discountAmount,
          finalAmount: computed.finalPrice,
          currency: computed.currency,
        },
      });

      return {
        paymentId: payment.id,
        orderId: order.id,
        amount: Number(payment.amount),
        originalAmount: computed.individualTotal,
        discountAmount: computed.discountAmount,
        currency: payment.currency,
        offerId: offer.id,
        offerTitle: offer.title,
        planId: offer.id,
        planName: offer.title,
        vaultId: targetVaultIds[0],
        vaultName: vaultDisplay,
        vaultIds: targetVaultIds,
        vaultNames,
        durationDays: requestedDurationDays,
        status: payment.status,
        keyId: this.razorpayService.getKeyId(),
        recurring: false as const,
      };
    });
  }
}
