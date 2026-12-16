export interface NormalizedRvaCurrencyPrice {
  id?: string;
  currency: string;
  price: number;
  regularPrice: number;
  discountPercentage: number;
}

export interface RvaPlanCurrencySource {
  price: unknown;
  regularPrice?: unknown;
  discountPercentage?: number;
  currency: string;
  currencyPrices?: Array<{
    id?: string;
    currency: string;
    price: unknown;
    regularPrice?: unknown;
    discountPercentage?: number;
  }>;
}

export interface ResolvedRvaPlanPricing {
  currency: string;
  price: number;
  regularPrice: number;
  discountPercentage: number;
}

export function normalizeRvaCurrencyPrices(
  rows?: RvaPlanCurrencySource['currencyPrices'],
): NormalizedRvaCurrencyPrice[] {
  return (rows ?? []).map((cp) => ({
    ...(cp.id ? { id: cp.id } : {}),
    currency: cp.currency.trim().toUpperCase(),
    price: Number(cp.price),
    regularPrice: Number(cp.regularPrice ?? cp.price),
    discountPercentage: Number(cp.discountPercentage ?? 0) || 0,
  }));
}

/**
 * Resolves the authoritative currency & prices for an RVA plan:
 * - When `requestedCurrency` is omitted, uses the plan's base `price` / `currency`
 *   (preserving backwards compatibility with existing API callers & tests).
 * - When `requestedCurrency` is supplied, finds the exact `currencyPrices` row (or
 *   matches `plan.currency`), otherwise falls back to `'USD'`, then the plan's base row.
 */
export function resolveRvaPlanPricing(
  plan: RvaPlanCurrencySource,
  requestedCurrency?: string,
): ResolvedRvaPlanPricing {
  const baseCurrency = (plan.currency || 'INR').trim().toUpperCase();
  const baseResolved: ResolvedRvaPlanPricing = {
    currency: baseCurrency,
    price: Number(plan.price),
    regularPrice: Number(plan.regularPrice ?? plan.price),
    discountPercentage: Number(plan.discountPercentage ?? 0) || 0,
  };

  const target = requestedCurrency?.trim().toUpperCase();
  if (!target) {
    return baseResolved;
  }

  const rows = normalizeRvaCurrencyPrices(plan.currencyPrices);
  const exact = rows.find((row) => row.currency === target);
  if (exact) {
    return {
      currency: exact.currency,
      price: exact.price,
      regularPrice: exact.regularPrice,
      discountPercentage: exact.discountPercentage,
    };
  }
  if (baseCurrency === target) {
    return baseResolved;
  }

  const usd = rows.find((row) => row.currency === 'USD');
  if (usd) {
    return {
      currency: usd.currency,
      price: usd.price,
      regularPrice: usd.regularPrice,
      discountPercentage: usd.discountPercentage,
    };
  }
  return baseResolved;
}
