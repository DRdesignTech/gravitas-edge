import { BundleOfferRecord, OfferCurrencyPrice, PricingGroup } from '@/lib/types';
import { DEFAULT_FALLBACK_CURRENCY, resolvePlanPricing } from '@/lib/currency-exchange';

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
  currency?: string;
  currencyPrices?: OfferCurrencyPrice[];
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

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function resolveOfferRuleForCurrency(
  offer: BundleOfferDefinition,
  requestedCurrency?: string,
): { currency: string; bundlePrice: number | null; discountValue: number | null } {
  const target = (requestedCurrency || DEFAULT_FALLBACK_CURRENCY).trim().toUpperCase();
  const baseCurrency = (offer.currency || DEFAULT_FALLBACK_CURRENCY).trim().toUpperCase();
  const basePoint = {
    currency: baseCurrency,
    bundlePrice: offer.bundlePrice != null ? Number(offer.bundlePrice) : null,
    discountValue: offer.discountValue != null ? Number(offer.discountValue) : null,
  };

  const entries = offer.currencyPrices ?? [];
  const exact = entries.find((e) => e.currency.toUpperCase() === target);
  if (exact) {
    return {
      currency: exact.currency.toUpperCase(),
      bundlePrice: exact.bundlePrice != null ? Number(exact.bundlePrice) : null,
      discountValue: exact.discountValue != null ? Number(exact.discountValue) : null,
    };
  }
  if (baseCurrency === target) return basePoint;

  const usdEntry = entries.find((e) => e.currency.toUpperCase() === DEFAULT_FALLBACK_CURRENCY);
  if (usdEntry) {
    return {
      currency: DEFAULT_FALLBACK_CURRENCY,
      bundlePrice: usdEntry.bundlePrice != null ? Number(usdEntry.bundlePrice) : null,
      discountValue: usdEntry.discountValue != null ? Number(usdEntry.discountValue) : null,
    };
  }
  if (baseCurrency === DEFAULT_FALLBACK_CURRENCY) return basePoint;

  return basePoint;
}

/**
 * Look up a vault's individual plan price for the requested duration and currency
 * directly from backend plan `currencyPrices` (defaulting to USD or base currency).
 */
export function getUnitPriceForDuration(
  group: PricingGroup | undefined,
  durationDays: number,
  requestedCurrency = DEFAULT_FALLBACK_CURRENCY,
): { price: number; currency: string } {
  if (!group || group.plans.length === 0) {
    return { price: 0, currency: requestedCurrency || DEFAULT_FALLBACK_CURRENCY };
  }
  const exact = group.plans.find((p) => p.durationDays === durationDays);
  const fallback = exact ?? group.plans[0];
  const resolved = resolvePlanPricing(fallback, requestedCurrency);
  return {
    price: resolved.discountedPrice,
    currency: resolved.currency,
  };
}

/**
 * Resolve a live database bundle offer against live PricingGroup[] data
 * using the offer's own configured durationDays and selected currency.
 */
export function computeResolvedOffer(
  offer: BundleOfferDefinition,
  groups: PricingGroup[],
  customVaultIds?: string[],
  requestedCurrency = DEFAULT_FALLBACK_CURRENCY,
): ResolvedBundleOffer | null {
  const groupMap = new Map(groups.map((g) => [g.vault.id, g]));
  const targetDurationDays = offer.durationDays;

  const rule = resolveOfferRuleForCurrency(offer, requestedCurrency);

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
      const { price, currency } = getUnitPriceForDuration(g, targetDurationDays, rule.currency);
      return {
        vaultId: g.vault.id,
        vaultName: g.vault.name,
        unitPrice: price,
        currency,
      };
    })
    .filter((item): item is BundleOfferVaultItem => item !== null);

  if (vaultItems.length === 0) return null;

  const currency = rule.currency || vaultItems[0].currency || DEFAULT_FALLBACK_CURRENCY;
  const individualTotal = roundMoney(vaultItems.reduce((sum, v) => sum + v.unitPrice, 0));

  let finalPrice = individualTotal;
  if (offer.pricingMode === 'FIXED_PRICE' && rule.bundlePrice != null) {
    finalPrice = roundMoney(rule.bundlePrice);
  } else if (offer.pricingMode === 'PERCENTAGE_DISCOUNT' && rule.discountValue != null) {
    finalPrice = Number.isInteger(individualTotal)
      ? Math.max(1, Math.round(individualTotal * (1 - rule.discountValue / 100)))
      : Math.max(0.01, roundMoney(individualTotal * (1 - rule.discountValue / 100)));
  } else if (offer.pricingMode === 'FIXED_DISCOUNT' && rule.discountValue != null) {
    finalPrice = Math.max(
      Number.isInteger(individualTotal) ? 1 : 0.01,
      roundMoney(individualTotal - rule.discountValue),
    );
  }

  const savings = Math.max(0, roundMoney(individualTotal - finalPrice));
  const savingsPercentage = individualTotal > 0 ? Math.round((savings / individualTotal) * 100) : 0;

  const bonus = offer.bonusDays || 0;

  return {
    ...offer,
    bundlePrice: rule.bundlePrice,
    discountValue: rule.discountValue,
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
  requestedCurrency = DEFAULT_FALLBACK_CURRENCY,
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
    .map((def) => computeResolvedOffer(def, groups, undefined, requestedCurrency))
    .filter((item): item is ResolvedBundleOffer => item !== null);
}
