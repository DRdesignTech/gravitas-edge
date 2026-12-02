import { PaymentStatus } from '@prisma/client';

export const OFFER_CODE_REGEX = /^[A-Z0-9_-]{3,40}$/;

/** Only completed/paid checkouts count toward global & per-user offer redemption limits. */
export const OFFER_COUNTED_PAYMENT_STATUSES: PaymentStatus[] = [PaymentStatus.SUCCESS];

export function normalizeOfferCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const normalized = raw.trim().toUpperCase();
  return normalized.length > 0 ? normalized : null;
}

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface OfferVaultPricePoint {
  vaultId: string;
  vaultName: string;
  unitPrice: number;
  baseDurationUnitPrice: number;
  currency: string;
}

export interface ComputedOfferPrice {
  individualTotal: number;
  finalPrice: number;
  discountAmount: number;
  savingsPercentage: number;
  currency: string;
}

/**
 * Computes authoritative bundle pricing from live individual vault prices.
 * For FIXED_PRICE offers, matches bundlePrice on the base duration and scales
 * cleanly by the implied discount ratio on alternate durations (e.g. 90d/180d).
 */
export function computeBundlePrice(
  offer: {
    pricingMode: 'FIXED_PRICE' | 'PERCENTAGE_DISCOUNT' | 'FIXED_DISCOUNT';
    bundlePrice: number | null;
    discountValue: number | null;
    durationDays: number;
    currency: string;
  },
  vaultPrices: OfferVaultPricePoint[],
  requestedDurationDays: number,
): ComputedOfferPrice {
  const currency = vaultPrices[0]?.currency || offer.currency || 'INR';
  const individualTotal = roundMoney(
    vaultPrices.reduce((sum, v) => sum + Number(v.unitPrice || 0), 0),
  );

  let finalPrice = individualTotal;

  if (offer.pricingMode === 'FIXED_PRICE' && offer.bundlePrice != null) {
    if (requestedDurationDays === offer.durationDays) {
      finalPrice = roundMoney(offer.bundlePrice);
    } else {
      const baseTotal = vaultPrices.reduce(
        (sum, v) => sum + Number(v.baseDurationUnitPrice || 0),
        0,
      );
      const ratio = baseTotal > 0 ? Math.min(1, offer.bundlePrice / baseTotal) : 0.85;
      finalPrice = Math.max(1, Math.round(individualTotal * ratio));
    }
  } else if (offer.pricingMode === 'PERCENTAGE_DISCOUNT' && offer.discountValue != null) {
    finalPrice = Math.max(1, Math.round(individualTotal * (1 - offer.discountValue / 100)));
  } else if (offer.pricingMode === 'FIXED_DISCOUNT' && offer.discountValue != null) {
    finalPrice = Math.max(1, roundMoney(individualTotal - offer.discountValue));
  }

  const discountAmount = Math.max(0, roundMoney(individualTotal - finalPrice));
  const savingsPercentage =
    individualTotal > 0 ? Math.round((discountAmount / individualTotal) * 100) : 0;

  return {
    individualTotal,
    finalPrice,
    discountAmount,
    savingsPercentage,
    currency,
  };
}

export function serializeBundleOffer(
  offer: {
    id: string;
    title: string;
    code: string | null;
    subtitle: string | null;
    badgeText: string | null;
    type: 'FIXED_BUNDLE' | 'PICK_N_BUNDLE' | 'PROMO_DISCOUNT';
    pricingMode: 'FIXED_PRICE' | 'PERCENTAGE_DISCOUNT' | 'FIXED_DISCOUNT';
    bundlePrice: unknown;
    discountValue: unknown;
    currency: string;
    durationDays: number;
    minVaults: number;
    maxVaults: number | null;
    validFrom: Date | null;
    validUntil: Date | null;
    usageLimit: number | null;
    perUserUsageLimit: number;
    allowCouponStacking: boolean;
    isFeatured: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    vaults: { vaultId: string }[];
  },
  usageCount = 0,
) {
  return {
    id: offer.id,
    title: offer.title,
    code: offer.code ?? '',
    subtitle: offer.subtitle ?? '',
    badgeText: offer.badgeText ?? '',
    type: offer.type,
    pricingMode: offer.pricingMode,
    bundlePrice: offer.bundlePrice != null ? Number(offer.bundlePrice) : null,
    discountValue: offer.discountValue != null ? Number(offer.discountValue) : null,
    currency: offer.currency,
    durationDays: offer.durationDays,
    minVaults: offer.minVaults,
    maxVaults: offer.maxVaults ?? null,
    vaultIds: offer.vaults.map((v) => v.vaultId),
    validFrom: offer.validFrom ? offer.validFrom.toISOString() : '',
    validUntil: offer.validUntil ? offer.validUntil.toISOString() : '',
    usageLimit: offer.usageLimit ?? null,
    usageCount,
    remainingUsage: offer.usageLimit != null ? Math.max(0, offer.usageLimit - usageCount) : null,
    perUserUsageLimit: offer.perUserUsageLimit,
    allowCouponStacking: offer.allowCouponStacking,
    isFeatured: offer.isFeatured,
    isActive: offer.isActive,
    createdAt: offer.createdAt.toISOString(),
    updatedAt: offer.updatedAt.toISOString(),
  };
}
