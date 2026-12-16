'use client';

import CountryFlagIcon from '@/components/ui/CountryFlagIcon';
import { SUPPORTED_CURRENCIES } from '@/lib/currency-exchange';
import { DEFAULT_DISPLAY_CURRENCY, useCurrency } from '@/components/currency/CurrencyProvider';
import { HiArrowsRightLeft } from 'react-icons/hi2';

interface CurrencyExchangeBarProps {
  baseCurrency?: string;
  selectedCurrency?: string;
  onCurrencyChange?: (currencyCode: string) => void;
  className?: string;
}

/**
 * Reusable regional currency selector backed directly by server-defined
 * multi-currency plan prices. Synchronized with CurrencyProvider.
 */
export default function CurrencyExchangeBar({
  selectedCurrency: selectedCurrencyProp,
  onCurrencyChange,
  className = '',
}: CurrencyExchangeBarProps) {
  const { currency: globalCurrency, setCurrency: setGlobalCurrency } = useCurrency();

  const selectedCurrency = selectedCurrencyProp ?? globalCurrency;

  const handleSelectCurrency = (code: string) => {
    setGlobalCurrency(code);
    onCurrencyChange?.(code);
  };

  const activeCurrencyMeta =
    SUPPORTED_CURRENCIES.find((c) => c.code === selectedCurrency) ??
    SUPPORTED_CURRENCIES.find((c) => c.code === DEFAULT_DISPLAY_CURRENCY) ??
    SUPPORTED_CURRENCIES[0];

  return (
    <div
      className={`rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-xs dark:border-[#1E3557] dark:bg-[#0D2038] ${className}`}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Title + Regional Pricing Info */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B]">
            <HiArrowsRightLeft className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white">
                Select Currency
              </p>
              <span className="rounded-full border border-[#D6952F]/40 bg-[#FFF8EB] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#9C6424] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                Regional Pricing
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
              Showing pricing for {activeCurrencyMeta.country} ({activeCurrencyMeta.code}). All
              other countries default to USD pricing.
            </p>
          </div>
        </div>

        {/* Right: Quick Currency Chips + Select Dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {SUPPORTED_CURRENCIES.map((curr) => {
              const active = selectedCurrency === curr.code;
              return (
                <button
                  key={curr.code}
                  type="button"
                  onClick={() => handleSelectCurrency(curr.code)}
                  title={`${curr.country} (${curr.code})`}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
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
                  {curr.code} · {curr.country}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
