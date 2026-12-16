import { calculateDiscountPercentage } from '@job-portal/shared';
import { formatMoney } from './format';
import { PlanCurrencyPrice } from './types';

export const PLAN_DURATION_OPTIONS = [
  { value: '30', label: '1 Month (30 days)' },
  { value: '90', label: '3 Months (90 days)' },
  { value: '180', label: '6 Months (180 days)' },
  { value: '365', label: '12 Months (365 days)' },
];

export const VALID_PLAN_DURATION_DAYS = [30, 90, 180, 365];

export const SUPPORTED_CURRENCY_OPTIONS = [
  { value: 'INR', country: 'India', label: 'India (INR)' },
  { value: 'USD', country: 'USA', label: 'USA (USD)' },
  { value: 'GBP', country: 'United Kingdom', label: 'United Kingdom (GBP)' },
  { value: 'AED', country: 'United Arab Emirates', label: 'United Arab Emirates (AED)' },
  { value: 'CAD', country: 'Canada', label: 'Canada (CAD)' },
  { value: 'EUR', country: 'Eurozone countries', label: 'Eurozone countries (EUR)' },
  { value: 'SGD', country: 'Singapore', label: 'Singapore (SGD)' },
  { value: 'AUD', country: 'Australia', label: 'Australia (AUD)' },
  { value: 'SAR', country: 'Saudi Arabia', label: 'Saudi Arabia (SAR)' },
] as const;

const CURRENCY_META_MAP = new Map<string, (typeof SUPPORTED_CURRENCY_OPTIONS)[number]>(
  SUPPORTED_CURRENCY_OPTIONS.map((c) => [c.value, c]),
);

export interface CurrencyPriceDraft {
  currency: string;
  price: string;
  regularPrice: string;
  discountPercent: string;
}

export const EMPTY_CURRENCY_PRICE_DRAFT: CurrencyPriceDraft = {
  currency: 'INR',
  price: '',
  regularPrice: '',
  discountPercent: '',
};

export function formatPlanDurationLabel(durationDays: number): string {
  const match = PLAN_DURATION_OPTIONS.find((opt) => Number(opt.value) === durationDays);
  return match ? match.label : `${durationDays} days`;
}

export function getCurrencyCountryLabel(code: string): string {
  return CURRENCY_META_MAP.get(code.toUpperCase())?.country ?? code.toUpperCase();
}

export function formatPlanMoney(amount: number | string, currency: string): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return formatMoney(0, currency);
  const hasFraction = Math.abs(num - Math.round(num)) > 0.0001;
  if (!hasFraction) return formatMoney(num, currency);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function roundMoneyInput(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '';
  return String(Math.round(value * 100) / 100);
}

export function resolvePlanCurrencyRows(plan: {
  currency: string;
  price: number | string;
  regularPrice?: number | string | null;
  discountPercentage?: number;
  currencyPrices?: PlanCurrencyPrice[];
}): PlanCurrencyPrice[] {
  if (plan.currencyPrices && plan.currencyPrices.length > 0) {
    return plan.currencyPrices.map((cp) => ({
      id: cp.id,
      currency: cp.currency,
      price: Number(cp.price),
      regularPrice: Number(cp.regularPrice),
      discountPercentage: cp.discountPercentage,
    }));
  }
  return [
    {
      currency: plan.currency,
      price: Number(plan.price),
      regularPrice: Number(plan.regularPrice ?? plan.price),
      discountPercentage:
        plan.discountPercentage ??
        calculateDiscountPercentage(plan.regularPrice ?? plan.price, plan.price),
    },
  ];
}

export function nextDraftOnPriceChange(
  d: CurrencyPriceDraft,
  nextPriceStr: string,
): CurrencyPriceDraft {
  const nextPrice = Number(nextPriceStr);
  const pct = Number(d.discountPercent);

  if (
    d.regularPrice.trim() === '' &&
    nextPriceStr.trim() !== '' &&
    Number.isFinite(nextPrice) &&
    nextPrice > 0 &&
    d.discountPercent.trim() !== '' &&
    Number.isFinite(pct) &&
    pct > 0 &&
    pct < 100
  ) {
    return {
      ...d,
      price: nextPriceStr,
      regularPrice: roundMoneyInput(nextPrice / (1 - pct / 100)),
    };
  }

  if (nextPriceStr.trim() !== '' && d.regularPrice.trim() !== '') {
    const derived = calculateDiscountPercentage(d.regularPrice, nextPriceStr);
    return {
      ...d,
      price: nextPriceStr,
      discountPercent: String(derived),
    };
  }

  return { ...d, price: nextPriceStr };
}

export function nextDraftOnRegularPriceChange(
  d: CurrencyPriceDraft,
  nextRegularStr: string,
): CurrencyPriceDraft {
  if (nextRegularStr.trim() !== '' && d.price.trim() !== '') {
    const derived = calculateDiscountPercentage(nextRegularStr, d.price);
    return {
      ...d,
      regularPrice: nextRegularStr,
      discountPercent: String(derived),
    };
  }

  const nextRegular = Number(nextRegularStr);
  const pct = Number(d.discountPercent);
  if (
    d.price.trim() === '' &&
    nextRegularStr.trim() !== '' &&
    Number.isFinite(nextRegular) &&
    nextRegular >= 0 &&
    d.discountPercent.trim() !== '' &&
    Number.isFinite(pct) &&
    pct >= 0 &&
    pct <= 100
  ) {
    return {
      ...d,
      regularPrice: nextRegularStr,
      price: roundMoneyInput(nextRegular * (1 - pct / 100)),
    };
  }

  return { ...d, regularPrice: nextRegularStr };
}

export function nextDraftOnDiscountChange(
  d: CurrencyPriceDraft,
  nextDiscountStr: string,
): CurrencyPriceDraft {
  const pct = Number(nextDiscountStr);
  if (nextDiscountStr.trim() === '' || !Number.isFinite(pct)) {
    return { ...d, discountPercent: nextDiscountStr };
  }

  const currentNum = Number(d.price);
  const regularNum = Number(d.regularPrice);

  if (d.price.trim() !== '' && Number.isFinite(currentNum) && currentNum > 0) {
    if (pct >= 0 && pct < 100) {
      return {
        ...d,
        discountPercent: nextDiscountStr,
        regularPrice: roundMoneyInput(currentNum / (1 - pct / 100)),
      };
    }
    return { ...d, discountPercent: nextDiscountStr };
  }

  if (d.price.trim() !== '' && Number.isFinite(currentNum) && currentNum === 0 && pct === 0) {
    return {
      ...d,
      discountPercent: nextDiscountStr,
      regularPrice: '0',
    };
  }

  if (
    d.regularPrice.trim() !== '' &&
    Number.isFinite(regularNum) &&
    regularNum >= 0 &&
    pct >= 0 &&
    pct <= 100
  ) {
    return {
      ...d,
      discountPercent: nextDiscountStr,
      price: roundMoneyInput(regularNum * (1 - pct / 100)),
    };
  }

  return { ...d, discountPercent: nextDiscountStr };
}
