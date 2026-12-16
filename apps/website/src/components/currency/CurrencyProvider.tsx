'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_FALLBACK_CURRENCY,
  PlanPricingSource,
  ResolvedPlanPricing,
  SUPPORTED_CURRENCIES,
  formatCurrencyAmount,
  resolvePlanPricing,
  resolveVaultPlansForCurrency,
} from '@/lib/currency-exchange';
import { PricingPlan } from '@/lib/types';

export const DEFAULT_DISPLAY_CURRENCY = DEFAULT_FALLBACK_CURRENCY;
export const CURRENCY_STORAGE_KEY = 'ge_display_currency';

export type SupportedCurrencyItem = (typeof SUPPORTED_CURRENCIES)[number];

export interface CurrencyContextValue {
  currency: string;
  baseCurrency: string;
  activeCurrencyMeta: SupportedCurrencyItem;
  setCurrency: (code: string) => void;
  formatPrice: (amount: number, sourceCurrency?: string) => string;
  convertPrice: (
    amount: number,
    sourceCurrency?: string,
  ) => { amount: number; currency: string; converted: boolean };
  resolvePlanPrice: (plan: PlanPricingSource) => ResolvedPlanPricing;
  resolveVaultPlans: (plans: PricingPlan[]) => PricingPlan[];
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
  setCurrency: () => {},
  formatPrice: (amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) =>
    formatCurrencyAmount(amount, sourceCurrency),
  convertPrice: (amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) => ({
    amount,
    currency: (sourceCurrency || DEFAULT_DISPLAY_CURRENCY).toUpperCase(),
    converted: false,
  }),
  resolvePlanPrice: (plan: PlanPricingSource) => resolvePlanPricing(plan, DEFAULT_DISPLAY_CURRENCY),
  resolveVaultPlans: (plans: PricingPlan[]) =>
    resolveVaultPlansForCurrency(plans, DEFAULT_DISPLAY_CURRENCY),
};

const CurrencyContext = createContext<CurrencyContextValue>(FALLBACK_CONTEXT);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<string>(DEFAULT_DISPLAY_CURRENCY);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (isSupportedCurrency(saved)) {
        setCurrencyState(saved.trim().toUpperCase());
      } else if (saved) {
        window.localStorage.setItem(CURRENCY_STORAGE_KEY, DEFAULT_DISPLAY_CURRENCY);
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

  const setCurrency = useCallback((code: string) => {
    const normalized = code.trim().toUpperCase();
    const next = isSupportedCurrency(normalized) ? normalized : DEFAULT_DISPLAY_CURRENCY;
    setCurrencyState(next);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const activeCurrencyMeta = useMemo(
    () => SUPPORTED_CURRENCIES.find((c) => c.code === currency) ?? DEFAULT_CURRENCY_META,
    [currency],
  );

  const convertPrice = useCallback(
    (amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) => ({
      amount,
      currency: (sourceCurrency || DEFAULT_DISPLAY_CURRENCY).trim().toUpperCase(),
      converted: false,
    }),
    [],
  );

  const formatPrice = useCallback((amount: number, sourceCurrency = DEFAULT_DISPLAY_CURRENCY) => {
    const normalizedSource = (sourceCurrency || DEFAULT_DISPLAY_CURRENCY).trim().toUpperCase();
    return formatCurrencyAmount(amount, normalizedSource);
  }, []);

  const resolvePlanPrice = useCallback(
    (plan: PlanPricingSource) => resolvePlanPricing(plan, currency),
    [currency],
  );

  const resolveVaultPlans = useCallback(
    (plans: PricingPlan[]) => resolveVaultPlansForCurrency(plans, currency),
    [currency],
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      baseCurrency: DEFAULT_DISPLAY_CURRENCY,
      activeCurrencyMeta,
      setCurrency,
      formatPrice,
      convertPrice,
      resolvePlanPrice,
      resolveVaultPlans,
    }),
    [
      currency,
      activeCurrencyMeta,
      setCurrency,
      formatPrice,
      convertPrice,
      resolvePlanPrice,
      resolveVaultPlans,
    ],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyContextValue {
  return useContext(CurrencyContext);
}
