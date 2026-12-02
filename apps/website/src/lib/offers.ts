import { BundleOfferRecord, PricingGroup } from '@/lib/types';

export type { OfferPricingMode, OfferType } from '@/lib/types';

export interface BundleOfferVaultItem {
  vaultId: string;
  vaultName: string;
  unitPrice: number;
  currency: string;
}

export interface BundleOfferDefinition {
  id: string;
  title: string;
  code: string;
  subtitle: string;
  badgeText: string;
  type: BundleOfferRecord['type'];
  pricingMode: BundleOfferRecord['pricingMode'];
  /** Used when pricingMode === 'FIXED_PRICE' on the offer's base duration */
  bundlePrice: number | null;
  discountValue: number | null;
  durationDays: number;
  bonusDays?: number;
  minVaults: number;
  maxVaults: number | null;
  vaultIds: string[];
  allowCouponStacking: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

export interface ResolvedBundleOffer extends BundleOfferDefinition {
  bonusDays: number;
  currency: string;
  vaultItems: BundleOfferVaultItem[];
  individualTotal: number;
  finalPrice: number;
  savings: number;
  savingsPercentage: number;
  totalAccessDays: number;
}

/**
 * Look up a vault's individual plan price for the requested duration (or closest plan).
 */
export function getUnitPriceForDuration(
  group: PricingGroup | undefined,
  durationDays: number,
): { price: number; currency: string } {
  if (!group || group.plans.length === 0) {
    return { price: 0, currency: 'INR' };
  }
  const exact = group.plans.find((p) => p.durationDays === durationDays);
  const fallback = exact ?? group.plans[0];
  return {
    price: Number(fallback.discountedPrice ?? fallback.price ?? 0),
    currency: fallback.currency || 'INR',
  };
}

/**
 * Resolve a live database bundle offer against live PricingGroup[] data
 * using the offer's own configured durationDays (never overridden by a client filter).
 */
export function computeResolvedOffer(
  offer: BundleOfferDefinition,
  groups: PricingGroup[],
  customVaultIds?: string[],
): ResolvedBundleOffer | null {
  const groupMap = new Map(groups.map((g) => [g.vault.id, g]));
  const targetDurationDays = offer.durationDays;

  const targetIds =
    customVaultIds && customVaultIds.length > 0
      ? customVaultIds
      : offer.type === 'PICK_N_BUNDLE'
        ? offer.vaultIds.slice(0, Math.max(2, offer.minVaults || 2))
        : offer.vaultIds;

  const vaultItems: BundleOfferVaultItem[] = targetIds
    .map((vid) => {
      const g = groupMap.get(vid);
      if (!g) return null;
      const { price, currency } = getUnitPriceForDuration(g, targetDurationDays);
      return {
        vaultId: g.vault.id,
        vaultName: g.vault.name,
        unitPrice: price,
        currency,
      };
    })
    .filter((item): item is BundleOfferVaultItem => item !== null);

  if (vaultItems.length === 0) return null;

  const currency = vaultItems[0].currency || 'INR';
  const individualTotal = vaultItems.reduce((sum, v) => sum + v.unitPrice, 0);

  let finalPrice = individualTotal;
  if (offer.pricingMode === 'FIXED_PRICE' && offer.bundlePrice != null) {
    finalPrice = offer.bundlePrice;
  } else if (offer.pricingMode === 'PERCENTAGE_DISCOUNT' && offer.discountValue != null) {
    finalPrice = Math.max(1, Math.round(individualTotal * (1 - offer.discountValue / 100)));
  } else if (offer.pricingMode === 'FIXED_DISCOUNT' && offer.discountValue != null) {
    finalPrice = Math.max(1, individualTotal - offer.discountValue);
  }

  const savings = Math.max(0, individualTotal - finalPrice);
  const savingsPercentage =
    individualTotal > 0 ? Math.round((savings / individualTotal) * 100) : 0;

  const bonus = offer.bonusDays || 0;

  return {
    ...offer,
    bonusDays: bonus,
    currency,
    vaultItems,
    individualTotal,
    finalPrice,
    savings,
    savingsPercentage,
    totalAccessDays: targetDurationDays + bonus,
  };
}

/**
 * Resolve ONLY live active offers returned by the backend API using each offer's own durationDays.
 */
export function resolveBundleOffers(
  definitions: BundleOfferRecord[],
  groups: PricingGroup[],
): ResolvedBundleOffer[] {
  if (!Array.isArray(definitions) || definitions.length === 0) return [];
  if (!Array.isArray(groups) || groups.length === 0) return [];

  return definitions
    .filter(
      (o) =>
        o &&
        o.isActive !== false &&
        ['FIXED_BUNDLE', 'PICK_N_BUNDLE', 'PROMO_DISCOUNT'].includes(o.type),
    )
    .map((def) => computeResolvedOffer(def, groups))
    .filter((item): item is ResolvedBundleOffer => item !== null);
}
