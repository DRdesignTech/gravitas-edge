import type { PlanCurrencyPrice, PricingPlan } from '@/lib/types';

export interface SupportedCurrencyOption {
  code: string;
  name: string;
  country: string;
  flagIso: string;
  locale: string;
  quick?: boolean;
}

/**
 * Only these 9 currencies are exposed on the frontend, matching the backend
 * SubscriptionPlanPrice matrix. All other countries fall back to USD pricing.
 */
export const SUPPORTED_CURRENCIES: SupportedCurrencyOption[] = [
  {
    code: 'AED',
    name: 'UAE Dirham',
    country: 'United Arab Emirates',
    flagIso: 'AE',
    locale: 'en-AE',
    quick: true,
  },
  {
    code: 'AUD',
    name: 'Australian Dollar',
    country: 'Australia',
    flagIso: 'AU',
    locale: 'en-AU',
    quick: true,
  },
  {
    code: 'CAD',
    name: 'Canadian Dollar',
    country: 'Canada',
    flagIso: 'CA',
    locale: 'en-CA',
    quick: true,
  },
  {
    code: 'EUR',
    name: 'Euro',
    country: 'Eurozone countries',
    flagIso: 'EU',
    locale: 'en-IE',
    quick: true,
  },
  {
    code: 'GBP',
    name: 'British Pound',
    country: 'United Kingdom',
    flagIso: 'GB',
    locale: 'en-GB',
    quick: true,
  },
  {
    code: 'INR',
    name: 'Indian Rupee',
    country: 'India',
    flagIso: 'IN',
    locale: 'en-IN',
    quick: true,
  },
  {
    code: 'SAR',
    name: 'Saudi Riyal',
    country: 'Saudi Arabia',
    flagIso: 'SA',
    locale: 'en-SA',
    quick: true,
  },
  {
    code: 'SGD',
    name: 'Singapore Dollar',
    country: 'Singapore',
    flagIso: 'SG',
    locale: 'en-SG',
    quick: true,
  },
  { code: 'USD', name: 'US Dollar', country: 'USA', flagIso: 'US', locale: 'en-US', quick: true },
];

export const DEFAULT_FALLBACK_CURRENCY = 'USD';

const SUPPORTED_CURRENCY_MAP = new Map<string, SupportedCurrencyOption>(
  SUPPORTED_CURRENCIES.map((c) => [c.code, c]),
);

export function formatCurrencyAmount(
  amount: number,
  currencyCode = DEFAULT_FALLBACK_CURRENCY,
): string {
  const code = (currencyCode || DEFAULT_FALLBACK_CURRENCY).trim().toUpperCase();
  const num = Number(amount);
  const safeAmount = Number.isFinite(num) ? num : 0;
  const meta = SUPPORTED_CURRENCY_MAP.get(code);
  const locale = meta?.locale ?? 'en-US';
  const hasFraction = Math.abs(safeAmount - Math.round(safeAmount)) > 0.0001;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: hasFraction ? 2 : 0,
    }).format(safeAmount);
  } catch {
    return `${code} ${hasFraction ? safeAmount.toFixed(2) : Math.round(safeAmount)}`;
  }
}

export interface PlanPricingSource {
  price: number;
  regularPrice?: number;
  discountedPrice?: number;
  discountPercentage?: number;
  currency: string;
  currencyPrices?: PlanCurrencyPrice[];
}

export interface ResolvedPlanPricing {
  currency: string;
  price: number;
  regularPrice: number;
  discountedPrice: number;
  discountPercentage: number;
}

function toResolvedEntry(entry: PlanCurrencyPrice): ResolvedPlanPricing {
  const price = Number(entry.price) || 0;
  const regularPrice = Number(entry.regularPrice ?? price) || 0;
  return {
    currency: entry.currency.toUpperCase(),
    price,
    regularPrice,
    discountedPrice: price,
    discountPercentage: Number(entry.discountPercentage ?? 0) || 0,
  };
}

/**
 * Resolves a plan's exact backend price for `requestedCurrency`:
 * 1. Exact currency entry from backend `currencyPrices` (or base plan currency)
 * 2. USD entry / base plan if the requested currency has no entry ("display USD by default")
 * 3. Plan's base backend currency if USD is not yet configured on that plan
 */
export function resolvePlanPricing(
  plan: PlanPricingSource,
  requestedCurrency: string,
): ResolvedPlanPricing {
  const target = (requestedCurrency || DEFAULT_FALLBACK_CURRENCY).trim().toUpperCase();
  const baseCurrency = (plan.currency || DEFAULT_FALLBACK_CURRENCY).trim().toUpperCase();
  const baseEntry: ResolvedPlanPricing = {
    currency: baseCurrency,
    price: Number(plan.discountedPrice ?? plan.price) || 0,
    regularPrice: Number(plan.regularPrice ?? plan.price) || 0,
    discountedPrice: Number(plan.discountedPrice ?? plan.price) || 0,
    discountPercentage: Number(plan.discountPercentage ?? 0) || 0,
  };

  const entries = plan.currencyPrices ?? [];

  if (SUPPORTED_CURRENCY_MAP.has(target)) {
    const exact = entries.find((e) => e.currency.toUpperCase() === target);
    if (exact) return toResolvedEntry(exact);
    if (baseCurrency === target) return baseEntry;
  }

  const usdEntry = entries.find((e) => e.currency.toUpperCase() === DEFAULT_FALLBACK_CURRENCY);
  if (usdEntry) return toResolvedEntry(usdEntry);
  if (baseCurrency === DEFAULT_FALLBACK_CURRENCY) return baseEntry;

  return baseEntry;
}

export function resolveVaultPlansForCurrency(
  plans: PricingPlan[],
  requestedCurrency: string,
): PricingPlan[] {
  return plans.map((plan) => {
    const resolved = resolvePlanPricing(plan, requestedCurrency);
    return {
      ...plan,
      currency: resolved.currency,
      price: resolved.price,
      regularPrice: resolved.regularPrice,
      discountedPrice: resolved.discountedPrice,
      discountPercentage: resolved.discountPercentage,
    };
  });
}
