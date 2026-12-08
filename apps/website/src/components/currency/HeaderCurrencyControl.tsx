'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { HiArrowPath, HiCheck, HiChevronDown, HiMagnifyingGlass, HiXMark } from 'react-icons/hi2';
import CountryFlagIcon from '@/components/ui/CountryFlagIcon';
import { resolveCrossRate, SUPPORTED_CURRENCIES } from '@/lib/currency-exchange';
import { DEFAULT_DISPLAY_CURRENCY, useCurrency } from '@/components/currency/CurrencyProvider';

function formatUnitRate(
  targetCode: string,
  rates: Record<string, number>,
  ratesBase: string,
): string {
  if (targetCode === DEFAULT_DISPLAY_CURRENCY) return '1.00';
  const rate = resolveCrossRate(DEFAULT_DISPLAY_CURRENCY, targetCode, rates, ratesBase);
  if (rate === null || !Number.isFinite(rate) || rate <= 0) return '—';
  if (rate >= 100) return rate.toFixed(1);
  if (rate >= 10) return rate.toFixed(2);
  return rate.toFixed(3);
}

export default function HeaderCurrencyControl({ compact = false }: { compact?: boolean }) {
  const {
    currency,
    activeCurrencyMeta,
    rates,
    rateDate,
    ratesBase,
    loading,
    error,
    setCurrency,
    refreshRates,
  } = useCurrency();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!open) {
      setSearch('');
      return;
    }

    const focusTimer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);

    if (isMobile) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        window.clearTimeout(focusTimer);
        window.removeEventListener('keydown', onKey);
        document.body.style.overflow = prevOverflow;
      };
    }

    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onOutside);
    };
  }, [open, isMobile]);

  const filteredCurrencies = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SUPPORTED_CURRENCIES;
    return SUPPORTED_CURRENCIES.filter(
      (item) => item.code.toLowerCase().includes(q) || item.name.toLowerCase().includes(q),
    );
  }, [search]);

  const handleSelect = (code: string) => {
    setCurrency(code);
    setOpen(false);
  };

  const renderCurrencyList = (mobileLayout: boolean) => (
    <div
      className={
        mobileLayout
          ? 'max-h-[58vh] overflow-y-auto px-2 py-2 space-y-1'
          : 'max-h-[300px] overflow-y-auto p-1.5 space-y-0.5'
      }
      role="listbox"
      aria-label="Currency options"
    >
      {filteredCurrencies.length === 0 ? (
        <p className="px-3 py-6 text-center text-xs text-[#64748B] dark:text-slate-400">
          No matching currency found.
        </p>
      ) : (
        filteredCurrencies.map((item) => {
          const isActive = item.code === currency;
          const unitRate = formatUnitRate(item.code, rates, ratesBase);
          return (
            <button
              key={item.code}
              type="button"
              role="option"
              aria-selected={isActive}
              onClick={() => handleSelect(item.code)}
              className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 ${
                mobileLayout ? 'py-2.5' : 'py-2'
              } text-left transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#FFF7E6] text-[#8A5416] ring-1 ring-[#D6952F]/40 dark:bg-[#152943] dark:text-[#F0C27B]'
                  : 'text-[#061B36] hover:bg-[#FAF8F4] dark:text-slate-200 dark:hover:bg-[#122645]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <CountryFlagIcon
                  isoCode={item.flagIso}
                  className="h-4 w-6 shrink-0 rounded-[3px] shadow-2xs ring-1 ring-black/10 dark:ring-white/10"
                />
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold tracking-wide">{item.code}</span>
                    {item.code === DEFAULT_DISPLAY_CURRENCY && (
                      <span className="rounded-full bg-[#061B36]/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#061B36] dark:bg-white/10 dark:text-slate-200">
                        Base
                      </span>
                    )}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-[#5B6479] dark:text-slate-400">
                    {item.name}
                  </span>
                </span>
              </span>

              <span className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-semibold tabular-nums text-[#5B6479] dark:text-slate-400">
                  {unitRate}
                </span>
                {isActive && <HiCheck className="h-4 w-4 text-[#D6952F] dark:text-[#F0C27B]" />}
              </span>
            </button>
          );
        })
      )}
    </div>
  );

  const mobileModal =
    mounted && open && isMobile
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose display currency"
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-3"
          >
            <div
              className="fixed inset-0 bg-[#061B36]/65 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#E9E5DC] bg-white shadow-2xl dark:border-[#1E3557] dark:bg-[#0B1D36]">
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#E9E5DC] bg-[#FAF8F4] px-4 py-3.5 dark:border-[#1E3557] dark:bg-[#08172E]">
                <div>
                  <h2 className="text-sm font-extrabold text-[#061B36] dark:text-white">
                    Select Currency
                  </h2>
                  <p className="text-[11px] text-[#5B6479] dark:text-slate-400">
                    {error
                      ? 'Fallback rate active'
                      : rateDate
                        ? `Live Frankfurter rate (${rateDate}) · 1 USD base`
                        : 'Fetching live Frankfurter rates...'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void refreshRates()}
                    disabled={loading}
                    aria-label="Refresh exchange rates"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E5DC] bg-white text-[#5B6479] hover:border-[#D6952F] hover:text-[#061B36] disabled:opacity-50 dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-slate-300 cursor-pointer"
                  >
                    <HiArrowPath className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close currency selector"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E9E5DC] bg-white text-[#5B6479] hover:border-[#D6952F] hover:text-[#061B36] dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-slate-300 cursor-pointer"
                  >
                    <HiXMark className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="border-b border-[#E9E5DC] px-3 py-2.5 dark:border-[#1E3557]">
                <div className="flex items-center gap-2 rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] px-3 py-2 focus-within:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E]">
                  <HiMagnifyingGlass className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search USD, INR, CNY, Euro..."
                    aria-label="Search currencies"
                    className="w-full bg-transparent text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
                    >
                      <HiXMark className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {renderCurrencyList(true)}

              {/* Footer note */}
              <div className="flex items-center justify-between border-t border-[#E9E5DC] bg-[#FAF8F4] px-4 py-2.5 text-[11px] text-[#5B6479] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-400">
                <span>Base currency: USD ($)</span>
                {currency !== DEFAULT_DISPLAY_CURRENCY && (
                  <button
                    type="button"
                    onClick={() => handleSelect(DEFAULT_DISPLAY_CURRENCY)}
                    className="font-bold text-[#9C6424] hover:underline dark:text-[#F0C27B] cursor-pointer"
                  >
                    Reset to USD
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup={isMobile ? 'dialog' : 'listbox'}
        aria-expanded={open}
        aria-label={`Change display currency (${activeCurrencyMeta.code} - ${activeCurrencyMeta.name})`}
        title={`Display Currency: ${activeCurrencyMeta.code} (${activeCurrencyMeta.name})`}
        className={`inline-flex items-center gap-1.5 rounded-full border border-[#E9E5DC] dark:border-[#1E3557] bg-white dark:bg-[#0C1E38] ${
          compact ? 'h-8 px-2 sm:px-2.5' : 'h-9 px-2.5 sm:px-3'
        } text-xs font-bold text-[#061B36] dark:text-[#F2F5FA] shadow-2xs hover:border-[#D6952F] transition-colors cursor-pointer`}
      >
        <CountryFlagIcon
          isoCode={activeCurrencyMeta.flagIso}
          className="h-3.5 w-5 shrink-0 rounded-[2px] shadow-2xs ring-1 ring-black/10 dark:ring-white/10"
        />
        <span className="text-[11px] sm:text-xs font-extrabold tracking-wide">
          {activeCurrencyMeta.code}
        </span>
        <HiChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-[#5B6479] dark:text-[#93A3BE] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Desktop Custom Dropdown */}
      {open && !isMobile && (
        <div
          className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#E9E5DC] bg-white shadow-xl z-50 dark:border-[#1E3557] dark:bg-[#0B1D36]"
          role="dialog"
          aria-label="Currency selector dropdown"
        >
          <div className="flex items-center justify-between border-b border-[#E9E5DC] bg-[#FAF8F4] px-3.5 py-2.5 dark:border-[#1E3557] dark:bg-[#08172E]">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#061B36] dark:text-white">
                Display Currency
              </p>
              <p className="truncate text-[10px] text-[#5B6479] dark:text-slate-400">
                {error
                  ? 'Using cached/fallback rates'
                  : rateDate
                    ? `Frankfurter live (${rateDate}) · 1 USD`
                    : 'Loading Frankfurter rates...'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void refreshRates()}
              disabled={loading}
              title="Refresh exchange rates"
              aria-label="Refresh exchange rates"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#E9E5DC] bg-white text-[#5B6479] hover:border-[#D6952F] hover:text-[#061B36] disabled:opacity-50 dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-slate-300 cursor-pointer"
            >
              <HiArrowPath className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="border-b border-[#E9E5DC] px-2.5 py-2 dark:border-[#1E3557]">
            <div className="flex items-center gap-2 rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] px-2.5 py-1.5 focus-within:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E]">
              <HiMagnifyingGlass className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search currency or code..."
                aria-label="Search currencies"
                className="w-full bg-transparent text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
                >
                  <HiXMark className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {renderCurrencyList(false)}

          <div className="flex items-center justify-between border-t border-[#E9E5DC] bg-[#FAF8F4] px-3.5 py-2 text-[10px] text-[#5B6479] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-400">
            <span>Base: USD ($)</span>
            {currency !== DEFAULT_DISPLAY_CURRENCY && (
              <button
                type="button"
                onClick={() => handleSelect(DEFAULT_DISPLAY_CURRENCY)}
                className="font-bold text-[#9C6424] hover:underline dark:text-[#F0C27B] cursor-pointer"
              >
                Reset to USD
              </button>
            )}
          </div>
        </div>
      )}

      {mobileModal}
    </div>
  );
}
