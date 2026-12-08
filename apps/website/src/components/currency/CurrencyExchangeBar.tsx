'use client';

import CountryFlagIcon from '@/components/ui/CountryFlagIcon';
import { SUPPORTED_CURRENCIES, resolveCrossRate } from '@/lib/currency-exchange';
import { DEFAULT_DISPLAY_CURRENCY, useCurrency } from '@/components/currency/CurrencyProvider';
import { HiArrowPath, HiArrowsRightLeft, HiExclamationTriangle } from 'react-icons/hi2';

export interface CurrencyRateState {
  rates: Record<string, number>;
  date: string | null;
  loading: boolean;
  error: string;
}

interface CurrencyExchangeBarProps {
  baseCurrency?: string;
  selectedCurrency?: string;
  onCurrencyChange?: (currencyCode: string) => void;
  onRatesChange?: (state: CurrencyRateState) => void;
  className?: string;
}

/**
 * Custom reusable currency selector & Frankfurter exchange-rate controller.
 * Synchronized with global CurrencyProvider so changes update every page cleanly.
 */
export default function CurrencyExchangeBar({
  baseCurrency = DEFAULT_DISPLAY_CURRENCY,
  selectedCurrency: selectedCurrencyProp,
  onCurrencyChange,
  className = '',
}: CurrencyExchangeBarProps) {
  const {
    currency: globalCurrency,
    setCurrency: setGlobalCurrency,
    rates,
    rateDate,
    ratesBase,
    loading: loadingRates,
    error: rateError,
    refreshRates,
  } = useCurrency();

  const selectedCurrency = selectedCurrencyProp ?? globalCurrency;

  const handleSelectCurrency = (code: string) => {
    setGlobalCurrency(code);
    onCurrencyChange?.(code);
  };

  const activeCurrencyMeta =
    SUPPORTED_CURRENCIES.find((c) => c.code === selectedCurrency) ?? SUPPORTED_CURRENCIES[0];
  const quickOptions = SUPPORTED_CURRENCIES.filter((c) => c.quick);
  const activeRatio = resolveCrossRate(baseCurrency, selectedCurrency, rates, ratesBase);

  return (
    <div
      className={`rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-xs dark:border-[#1E3557] dark:bg-[#0D2038] ${className}`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Title + Live Frankfurter Rate Badge */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B]">
            <HiArrowsRightLeft className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white">
                Display Currency Converter
              </p>
              <span className="rounded-full border border-[#D6952F]/40 bg-[#FFF8EB] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9C6424] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                Frankfurter Live FX
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
              {rateError ? (
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                  <HiExclamationTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{rateError}</span>
                </span>
              ) : selectedCurrency === baseCurrency ? (
                `Showing original ${baseCurrency} prices · Select any currency to convert`
              ) : activeRatio !== null ? (
                activeRatio < 1 ? (
                  `1 ${selectedCurrency} ≈ ${(1 / activeRatio).toFixed(2)} ${baseCurrency} · Frankfurter reference rate${
                    rateDate ? ` (${rateDate})` : ''
                  } (indicative)`
                ) : (
                  `1 ${baseCurrency} = ${activeRatio.toFixed(4)} ${selectedCurrency} · Frankfurter reference rate${
                    rateDate ? ` (${rateDate})` : ''
                  } (indicative)`
                )
              ) : loadingRates ? (
                'Fetching live Frankfurter exchange rates...'
              ) : (
                `Rate for ${selectedCurrency} unavailable right now; showing ${baseCurrency}`
              )}
            </p>
          </div>
        </div>

        {/* Right: Quick Currency Chips + Full Select Dropdown + Refresh */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Flag Pills */}
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {quickOptions.map((curr) => {
              const active = selectedCurrency === curr.code;
              const disabled =
                curr.code !== baseCurrency &&
                rates[curr.code] === undefined &&
                !loadingRates &&
                !rateError;
              return (
                <button
                  key={curr.code}
                  type="button"
                  onClick={() => handleSelectCurrency(curr.code)}
                  disabled={disabled}
                  title={`${curr.code} — ${curr.name}`}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition cursor-pointer disabled:opacity-45 ${
                    active
                      ? 'border-[#D6952F] bg-[#061B36] text-[#F0C27B] shadow-2xs dark:bg-[#D6952F] dark:text-[#061B36]'
                      : 'border-[#E9E5DC] bg-[#FAF8F5] text-[#061B36] hover:border-[#D6952F]/60 dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-200'
                  }`}
                >
                  <CountryFlagIcon isoCode={curr.flagIso} className="h-3 w-4" />
                  <span>{curr.code}</span>
                </button>
              );
            })}
          </div>

          {/* All Currencies Dropdown */}
          <div className="flex items-center gap-1.5">
            <div className="relative inline-flex items-center">
              <span className="pointer-events-none absolute left-2.5 flex items-center">
                <CountryFlagIcon isoCode={activeCurrencyMeta.flagIso} className="h-3 w-4" />
              </span>
              <select
                value={selectedCurrency}
                onChange={(e) => handleSelectCurrency(e.target.value)}
                aria-label="Select display currency"
                className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] py-1.5 pl-8 pr-3 text-xs font-bold text-[#061B36] outline-none transition focus:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white"
              >
                {SUPPORTED_CURRENCIES.map((curr) => (
                  <option key={curr.code} value={curr.code}>
                    {curr.code} · {curr.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => void refreshRates()}
              disabled={loadingRates}
              title="Refresh exchange rates from Frankfurter"
              aria-label="Refresh exchange rates"
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] text-[#5B6479] transition hover:border-[#D6952F] hover:text-[#061B36] disabled:opacity-50 dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-300 cursor-pointer"
            >
              <HiArrowPath className={`h-3.5 w-3.5 ${loadingRates ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
