'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  convertCurrencyAmount,
  fetchFrankfurterRates,
  formatConvertedMoney,
  SUPPORTED_CURRENCIES,
} from '@/lib/currency-exchange';
import { formatMoney } from '@/lib/format';

export const DEFAULT_DISPLAY_CURRENCY = 'USD';
export const CURRENCY_STORAGE_KEY = 'ge_display_currency';

export type SupportedCurrencyItem = (typeof SUPPORTED_CURRENCIES)[number];
type RateSnapshot = Awaited<ReturnType<typeof fetchFrankfurterRates>>;

export interface CurrencyContextValue {
  currency: string;
  baseCurrency: string;
  activeCurrencyMeta: SupportedCurrencyItem;
  rates: Record<string, number>;
  rateDate: string;
  ratesBase: string;
  loading: boolean;
  error: string | null;
  setCurrency: (code: string) => void;
  refreshRates: () => Promise<void>;
  formatPrice: (amount: number, sourceCurrency?: string) => string;
  convertPrice: (
    amount: number,
    sourceCurrency?: string,
  ) => ReturnType<typeof convertCurrencyAmount>;
}

const DEFAULT_CURRENCY_META: SupportedCurrencyItem =
  SUPPORTED_CURRENCIES.find((c) => c.code === DEFAULT_DISPLAY_CURRENCY) ?? SUPPORTED_CURRENCIES[0];

function isSupportedCurrency(code: string | null | undefined): code is string {
  if (!code) return false;
  const upper = code.trim().toUpperCase();
  return SUPPORTED_CURRENCIES.some((c) => c.code === upper);
}

const FALLBACK_CONTEXT: CurrencyContextValue = {
  currency: DEFAULT_DISPLAY_CURRENCY,
  baseCurrency: DEFAULT_DISPLAY_CURRENCY,
  activeCurrencyMeta: DEFAULT_CURRENCY_META,
  rates: { USD: 1 },
  rateDate: '',
  ratesBase: DEFAULT_DISPLAY_CURRENCY,
  loading: false,
  error: null,
  setCurrency: () => {},
  refreshRates: async () => {},
  formatPrice: (amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) =>
    formatMoney(amount, sourceCurrency || DEFAULT_DISPLAY_CURRENCY),
  convertPrice: (amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) => ({
    amount,
    currency: sourceCurrency || DEFAULT_DISPLAY_CURRENCY,
    converted: false,
  }),
};

const CurrencyContext = createContext<CurrencyContextValue>(FALLBACK_CONTEXT);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<string>(DEFAULT_DISPLAY_CURRENCY);
  const [snapshot, setSnapshot] = useState<RateSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (isSupportedCurrency(saved)) {
        setCurrencyState(saved.trim().toUpperCase());
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === CURRENCY_STORAGE_KEY && isSupportedCurrency(event.newValue)) {
        setCurrencyState(event.newValue.trim().toUpperCase());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const loadRates = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const next = await fetchFrankfurterRates(DEFAULT_DISPLAY_CURRENCY, forceRefresh);
      setSnapshot(next);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch live exchange rates';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRates(false);
  }, [loadRates]);

  const setCurrency = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    if (!isSupportedCurrency(normalized)) return;
    setCurrencyState(normalized);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const refreshRates = useCallback(async () => {
    await loadRates(true);
  }, [loadRates]);

  const rates = useMemo(() => snapshot?.rates ?? { USD: 1 }, [snapshot]);
  const ratesBase = snapshot?.base ?? DEFAULT_DISPLAY_CURRENCY;
  const rateDate = snapshot?.date ?? '';

  const activeCurrencyMeta = useMemo(
    () => SUPPORTED_CURRENCIES.find((c) => c.code === currency) ?? DEFAULT_CURRENCY_META,
    [currency],
  );

  const convertPrice = useCallback(
    (amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) => {
      const normalizedSource = (sourceCurrency || DEFAULT_DISPLAY_CURRENCY).trim().toUpperCase();
      return convertCurrencyAmount(amount, normalizedSource, currency, rates, ratesBase);
    },
    [currency, rates, ratesBase],
  );

  const formatPrice = useCallback(
    (amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) => {
      const normalizedSource = (sourceCurrency || DEFAULT_DISPLAY_CURRENCY).trim().toUpperCase();
      return formatConvertedMoney(amount, normalizedSource, currency, rates, ratesBase);
    },
    [currency, rates, ratesBase],
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      baseCurrency: DEFAULT_DISPLAY_CURRENCY,
      activeCurrencyMeta,
      rates,
      rateDate,
      ratesBase,
      loading,
      error,
      setCurrency,
      refreshRates,
      formatPrice,
      convertPrice,
    }),
    [
      currency,
      activeCurrencyMeta,
      rates,
      rateDate,
      ratesBase,
      loading,
      error,
      setCurrency,
      refreshRates,
      formatPrice,
      convertPrice,
    ],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  return useContext(CurrencyContext);
}
