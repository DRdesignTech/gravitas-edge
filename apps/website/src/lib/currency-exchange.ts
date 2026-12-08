export interface SupportedCurrencyOption {
  code: string;
  name: string;
  flagIso: string;
  locale: string;
  quick?: boolean;
}

export const SUPPORTED_CURRENCIES: SupportedCurrencyOption[] = [
  { code: 'AED', name: 'UAE Dirham', flagIso: 'AE', locale: 'en-AE', quick: true },
  { code: 'AUD', name: 'Australian Dollar', flagIso: 'AU', locale: 'en-AU' },
  { code: 'BRL', name: 'Brazilian Real', flagIso: 'BR', locale: 'pt-BR' },
  { code: 'CAD', name: 'Canadian Dollar', flagIso: 'CA', locale: 'en-CA' },
  { code: 'CHF', name: 'Swiss Franc', flagIso: 'CH', locale: 'de-CH' },
  { code: 'CNY', name: 'Chinese Yuan (Renminbi)', flagIso: 'CN', locale: 'zh-CN', quick: true },
  { code: 'EUR', name: 'Euro', flagIso: 'EU', locale: 'en-IE', quick: true },
  { code: 'GBP', name: 'British Pound', flagIso: 'GB', locale: 'en-GB', quick: true },
  { code: 'HKD', name: 'Hong Kong Dollar', flagIso: 'HK', locale: 'en-HK' },
  { code: 'INR', name: 'Indian Rupee', flagIso: 'IN', locale: 'en-IN', quick: true },
  { code: 'JPY', name: 'Japanese Yen', flagIso: 'JP', locale: 'ja-JP', quick: true },
  { code: 'KRW', name: 'South Korean Won', flagIso: 'KR', locale: 'ko-KR' },
  { code: 'MXN', name: 'Mexican Peso', flagIso: 'MX', locale: 'es-MX' },
  { code: 'NZD', name: 'New Zealand Dollar', flagIso: 'NZ', locale: 'en-NZ' },
  { code: 'QAR', name: 'Qatari Riyal', flagIso: 'QA', locale: 'en-QA' },
  { code: 'SAR', name: 'Saudi Riyal', flagIso: 'SA', locale: 'en-SA' },
  { code: 'SGD', name: 'Singapore Dollar', flagIso: 'SG', locale: 'en-SG', quick: true },
  { code: 'USD', name: 'US Dollar', flagIso: 'US', locale: 'en-US', quick: true },
  { code: 'ZAR', name: 'South African Rand', flagIso: 'ZA', locale: 'en-ZA' },
];

const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW']);

export interface FrankfurterRateSnapshot {
  base: string;
  date: string | null;
  rates: Record<string, number>;
  source: 'frankfurter-v2' | 'frankfurter-v1';
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const memoryCache = new Map<string, { data: FrankfurterRateSnapshot; fetchedAt: number }>();

/**
 * Fetches live reference exchange rates from the open Frankfurter API
 * (v2 primary for global currencies such as AED & SAR, with v1 fallback).
 */
export async function fetchFrankfurterRates(
  baseCurrency = 'INR',
  forceRefresh = false,
): Promise<FrankfurterRateSnapshot> {
  const base = (baseCurrency || 'INR').toUpperCase();
  const cached = memoryCache.get(base);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached.data;
  }

  const quotes = SUPPORTED_CURRENCIES.map((c) => c.code)
    .filter((code) => code !== base)
    .join(',');

  // 1. Primary: Frankfurter v2 API (supports global central bank currencies including AED & SAR)
  try {
    const v2Url = `https://api.frankfurter.dev/v2/rates?base=${encodeURIComponent(base)}&quotes=${encodeURIComponent(quotes)}`;
    const res = await fetch(v2Url, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const rows = (await res.json()) as Array<{
        date?: string;
        base?: string;
        quote?: string;
        rate?: number;
      }>;
      if (Array.isArray(rows) && rows.length > 0) {
        const rates: Record<string, number> = { [base]: 1 };
        let latestDate: string | null = null;
        for (const row of rows) {
          if (row?.quote && typeof row.rate === 'number' && Number.isFinite(row.rate)) {
            rates[row.quote.toUpperCase()] = row.rate;
            if (row.date) latestDate = row.date;
          }
        }
        const snapshot: FrankfurterRateSnapshot = {
          base,
          date: latestDate,
          rates,
          source: 'frankfurter-v2',
        };
        memoryCache.set(base, { data: snapshot, fetchedAt: Date.now() });
        return snapshot;
      }
    }
  } catch {
    // Fall through to Frankfurter v1 API
  }

  // 2. Fallback: Frankfurter v1 API
  const v1Url = `https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}`;
  const fallbackRes = await fetch(v1Url, { headers: { Accept: 'application/json' } });
  if (!fallbackRes.ok) {
    throw new Error(`Frankfurter rate request failed (${fallbackRes.status})`);
  }
  const v1Data = (await fallbackRes.json()) as {
    date?: string;
    base?: string;
    rates?: Record<string, number>;
  };

  const snapshot: FrankfurterRateSnapshot = {
    base: (v1Data.base || base).toUpperCase(),
    date: v1Data.date || null,
    rates: {
      [base]: 1,
      ...(v1Data.rates || {}),
    },
    source: 'frankfurter-v1',
  };
  memoryCache.set(base, { data: snapshot, fetchedAt: Date.now() });
  return snapshot;
}

/**
 * Computes exchange rate between any two currencies given a base-keyed rate map.
 */
export function resolveCrossRate(
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>,
  ratesBase = 'INR',
): number | null {
  const from = (fromCurrency || 'INR').toUpperCase();
  const to = (toCurrency || from).toUpperCase();
  if (from === to) return 1;

  const base = ratesBase.toUpperCase();
  const fromRate = from === base ? 1 : rates[from];
  const toRate = to === base ? 1 : rates[to];

  if (typeof fromRate !== 'number' || typeof toRate !== 'number' || fromRate <= 0) {
    return null;
  }

  return toRate / fromRate;
}

export function convertCurrencyAmount(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rates: Record<string, number>,
  ratesBase = 'INR',
): { amount: number; currency: string; converted: boolean } {
  const from = (fromCurrency || 'INR').toUpperCase();
  const to = (toCurrency || from).toUpperCase();
  if (!Number.isFinite(amount) || from === to) {
    return { amount, currency: from, converted: false };
  }

  const ratio = resolveCrossRate(from, to, rates, ratesBase);
  if (ratio === null) {
    return { amount, currency: from, converted: false };
  }

  return {
    amount: amount * ratio,
    currency: to,
    converted: true,
  };
}

export function formatConvertedMoney(
  amount: number,
  fromCurrency: string,
  targetCurrency: string,
  rates: Record<string, number>,
  ratesBase = 'INR',
): string {
  const result = convertCurrencyAmount(amount, fromCurrency, targetCurrency, rates, ratesBase);
  const meta = SUPPORTED_CURRENCIES.find((c) => c.code === result.currency);
  const locale = meta?.locale ?? 'en-US';
  const isZeroDecimal = ZERO_DECIMAL_CURRENCIES.has(result.currency);
  const showDecimals = !isZeroDecimal && result.converted && Math.abs(result.amount) < 250;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: result.currency,
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    }).format(result.amount);
  } catch {
    return `${result.currency} ${showDecimals ? result.amount.toFixed(2) : Math.round(result.amount)}`;
  }
}
