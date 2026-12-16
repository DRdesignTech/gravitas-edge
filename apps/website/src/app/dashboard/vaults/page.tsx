'use client';

import Link from 'next/link';
import { useEffect, useState, useMemo, useRef } from 'react';
import {
  HiArrowRight,
  HiBuildingOffice2,
  HiCheck,
  HiChevronDown,
  HiGift,
  HiLockClosed,
  HiLockOpen,
  HiMagnifyingGlass,
  HiShieldCheck,
  HiSparkles,
  HiXMark,
} from 'react-icons/hi2';
import { fetchPublicOffers, fetchPublicPricing, fetchVaults } from '@/lib/services';
import { BundleOfferRecord, PricingGroup, Vault } from '@/lib/types';
import { resolveBundleOffers } from '@/lib/offers';
import { useCurrency } from '@/components/currency/CurrencyProvider';
import { Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { VaultCard } from '@/components/cards';
import { getErrorMessage } from '@/lib/errors';

export default function VaultsPage() {
  const { currency: displayCurrency } = useCurrency();
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [pricing, setPricing] = useState<PricingGroup[]>([]);
  const [offers, setOffers] = useState<BundleOfferRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recommended' | 'name-asc' | 'name-desc'>('recommended');
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([
      fetchVaults(),
      fetchPublicPricing().catch(() => []),
      fetchPublicOffers().catch(() => []),
    ])
      .then(([v, p, o]) => {
        setVaults(v || []);
        setPricing(p || []);
        setOffers(Array.isArray(o) ? o : []);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const resolvedOffers = useMemo(
    () => resolveBundleOffers(offers, pricing, displayCurrency),
    [offers, pricing, displayCurrency],
  );
  const topSavingsPct = useMemo(() => {
    if (resolvedOffers.length === 0) return 0;
    return Math.max(0, ...resolvedOffers.map((o) => o.savingsPercentage));
  }, [resolvedOffers]);

  // Compute counts
  const unlockedCount = vaults.filter((v) => !v.locked).length;
  const lockedCount = vaults.filter((v) => v.locked).length;

  // Extract distinct vault types
  const vaultTypes = useMemo(() => {
    const types = new Set<string>();
    vaults.forEach((v) => {
      if (v.type) types.add(v.type);
    });
    return Array.from(types);
  }, [vaults]);

  // Filter and sort vaults
  const filteredVaults = useMemo(() => {
    let result = [...vaults];

    // Access filter
    if (accessFilter === 'unlocked') {
      result = result.filter((v) => !v.locked);
    } else if (accessFilter === 'locked') {
      result = result.filter((v) => v.locked);
    }

    // Type filter
    if (selectedType !== 'all') {
      result = result.filter((v) => v.type === selectedType);
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((v) => {
        const nameMatch = v.name.toLowerCase().includes(q);
        const descMatch = (v.description || '').toLowerCase().includes(q);
        const typeMatch = (v.type || '').toLowerCase().includes(q);
        const expMatch = (v.experienceLevels || []).some((el) => el.name.toLowerCase().includes(q));
        return nameMatch || descMatch || typeMatch || expMatch;
      });
    }

    // Sort order
    if (sortBy === 'recommended') {
      result.sort((a, b) => {
        // Unlocked vaults first, then sortOrder
        if (a.locked !== b.locked) return a.locked ? 1 : -1;
        return (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
      });
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name-desc') {
      result.sort((a, b) => b.name.localeCompare(a.name));
    }

    return result;
  }, [vaults, accessFilter, selectedType, searchQuery, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || accessFilter !== 'all' || selectedType !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setAccessFilter('all');
    setSelectedType('all');
    setSortBy('recommended');
  };

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          1. EXECUTIVE HEADER BANNER (ALIGNED WITH DASHBOARD)
          ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCE5F2] bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE] to-[#E6EFFB] p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:from-[#0B1F3A] dark:via-[#0D2340] dark:to-[#091A31]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-3/5 opacity-70 dark:opacity-45 bg-cover bg-center [mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)]"
          style={{ backgroundImage: "url('/images/vault_uae_global.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE]/70 to-transparent dark:from-[#0B1F3A] dark:via-[#0D2340]/70 dark:to-transparent"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F2] bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9C6424] shadow-2xs backdrop-blur-sm dark:border-[#1E3557] dark:bg-[#08172E]/85 dark:text-[#F0C27B]">
                <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
                Executive Requisition Sectors
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {loading ? 'Syncing vaults...' : `${unlockedCount} of ${vaults.length} Unlocked`}
              </span>
            </div>
            <h1 className="mt-2.5 font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
              Opportunity Vaults Directory
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#334155] dark:text-slate-300 max-w-2xl">
              Explore regional and functional candidate vaults holding unadvertised pre-market
              executive roles with unmasked direct recruiter contacts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/bundles"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#061B36] to-[#0D2B52] px-4 py-2.5 text-xs font-bold text-[#F0C27B] shadow-xs ring-1 ring-[#D6952F]/40 transition hover:brightness-110 dark:from-[#10294B] dark:to-[#0A203D] no-underline"
            >
              <HiGift className="h-3.5 w-3.5 shrink-0" />
              <span>Bundles &amp; Offers</span>
              {!loading && resolvedOffers.length > 0 && (
                <span className="rounded-full bg-[#D6952F] px-1.5 py-0.5 text-[10px] font-extrabold text-[#061B36]">
                  {resolvedOffers.length}
                </span>
              )}
            </Link>
            <Link
              href="/vaults"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
            >
              <span>Unlock More Vaults</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white/90 px-4 py-2.5 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. EXECUTIVE KPI SUMMARY CARDS
          ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-xs transition hover:shadow-md dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Total Vaults
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#061B36] dark:bg-[#152943] dark:text-[#F0C27B]">
              <HiBuildingOffice2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
            {vaults.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Regional &amp; functional sectors
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-xs transition hover:shadow-md dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Unlocked &amp; Active
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <HiLockOpen className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <p className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
              {unlockedCount}
            </p>
            {unlockedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                <HiCheck className="h-3 w-3" />
                Live
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Full contact unmasking active
          </p>
        </div>

        <div className="rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-xs transition hover:shadow-md dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Locked / Preview
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D6952F]/10 text-[#D6952F] dark:text-[#F0C27B]">
              <HiLockClosed className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <p className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#D6952F] dark:text-[#F0C27B]">
              {lockedCount}
            </p>
            {lockedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-[#9C6424] dark:bg-amber-950/70 dark:text-[#F0C27B]">
                Preview
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Subscribe to unlock contacts
          </p>
        </div>

        <div className="rounded-2xl border border-[#1E3557]/20 bg-gradient-to-br from-[#061B36] to-[#0D2B52] p-5 text-white shadow-xs transition hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9FB0CC]">
              Search Exclusivity
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D6952F]/20 text-[#F0C27B]">
              <HiShieldCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F0C27B]">
            100% Retained
          </p>
          <p className="mt-1 text-xs text-[#B6C4DA]">Pre-market executive requisitions</p>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2B. MULTI-VAULT BUNDLES & OFFERS CTA BANNER
          ───────────────────────────────────────────────────────────── */}
      {!loading && (
        <div className="relative overflow-hidden rounded-2xl border border-[#D6952F]/40 bg-gradient-to-r from-[#061B36] via-[#0A2548] to-[#0F2F5B] p-4 sm:p-5 text-white shadow-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#D6952F]/20 blur-2xl"
          />
          <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6952F] px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#061B36]">
                  <HiGift className="h-3.5 w-3.5" />
                  <span>
                    {resolvedOffers.length > 0
                      ? `${resolvedOffers.length} Live Bundle ${resolvedOffers.length === 1 ? 'Offer' : 'Offers'}`
                      : 'Multi-Vault Bundles & Offers'}
                  </span>
                </span>
                {topSavingsPct > 0 ? (
                  <span className="text-xs font-bold text-[#F0C27B]">
                    Save up to {topSavingsPct}% when unlocking multiple vaults together
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[#F0C27B]">
                    Combine 2+ Opportunity Vaults under one discounted checkout
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs sm:text-sm font-semibold text-[#E2E8F0]">
                {resolvedOffers.length > 0
                  ? `${resolvedOffers[0].title}${
                      resolvedOffers.length > 1
                        ? ` + ${resolvedOffers.length - 1} more ${
                            resolvedOffers.length - 1 === 1 ? 'offer' : 'offers'
                          }`
                        : ''
                    } — unlock all included vaults together or build a custom multi-vault bundle.`
                  : 'Use the interactive Pick-Any-N Bundle Builder to unlock two or more vaults simultaneously.'}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <Link
                href="/bundles"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#E5AC52] px-4 py-2.5 text-xs font-extrabold text-[#061B36] shadow-xs transition hover:brightness-105 no-underline whitespace-nowrap"
              >
                <span>
                  {resolvedOffers.length > 0 ? 'View Bundles & Offers' : 'Build Your Bundle'}
                </span>
                <HiArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. SEARCH & FILTER TOOLBAR (CUSTOM UI)
          ───────────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-[#DCE5F2] bg-white p-4 sm:p-5 shadow-xs space-y-4 dark:border-[#1E3557] dark:bg-[#0E2340]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8C9AC0]">
              <HiMagnifyingGlass className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vaults by name, region, function, or experience..."
              className="w-full rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] pl-10 pr-10 py-2.5 text-xs sm:text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] focus:border-[#D6952F] focus:bg-white focus:outline-none dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
              >
                <HiXMark className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Custom Sort Dropdown */}
          <div ref={sortRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setSortOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={sortOpen}
              className="inline-flex w-full md:w-auto items-center justify-between gap-2.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] px-3.5 py-2.5 text-xs font-semibold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white cursor-pointer min-w-[220px]"
            >
              <span className="truncate">
                <span className="text-[#64748B] dark:text-slate-400 mr-1">Sort:</span>
                {sortBy === 'recommended'
                  ? 'Recommended (Unlocked First)'
                  : sortBy === 'name-asc'
                    ? 'Name (A – Z)'
                    : 'Name (Z – A)'}
              </span>
              <HiChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[#64748B] transition-transform ${
                  sortOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {sortOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-[#DCE3EE] bg-white p-1.5 shadow-xl dark:border-[#1E3557] dark:bg-[#0E2340]">
                {[
                  { value: 'recommended' as const, label: 'Recommended (Unlocked First)' },
                  { value: 'name-asc' as const, label: 'Name (A – Z)' },
                  { value: 'name-desc' as const, label: 'Name (Z – A)' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.value);
                      setSortOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                      sortBy === opt.value
                        ? 'bg-[#FFF9EC] font-semibold text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                        : 'font-medium text-[#061B36] hover:bg-[#F4F8FE] dark:text-slate-200 dark:hover:bg-[#132A4A]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {sortBy === opt.value && (
                      <HiCheck className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Filter Pills / Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EEF2F7] dark:border-[#1E3557]">
          {/* Access Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mr-1">
              Access:
            </span>
            <button
              type="button"
              onClick={() => setAccessFilter('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                accessFilter === 'all'
                  ? 'bg-[#061B36] text-white shadow-2xs dark:bg-[#D6952F] dark:text-[#061B36]'
                  : 'bg-[#F8FAFD] text-[#475569] hover:bg-[#EEF4FC] border border-[#DCE3EE] dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
              }`}
            >
              All Vaults ({vaults.length})
            </button>

            <button
              type="button"
              onClick={() => setAccessFilter('unlocked')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                accessFilter === 'unlocked'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-[#F8FAFD] text-[#475569] hover:bg-emerald-50 border border-[#DCE3EE] dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
              }`}
            >
              <HiLockOpen className="h-3.5 w-3.5" />
              <span>Unlocked Only ({unlockedCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setAccessFilter('locked')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                accessFilter === 'locked'
                  ? 'bg-gradient-to-r from-[#D6952F] to-[#C08124] text-white font-bold shadow-2xs'
                  : 'bg-[#F8FAFD] text-[#475569] hover:bg-amber-50 border border-[#DCE3EE] dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
              }`}
            >
              <HiLockClosed className="h-3.5 w-3.5" />
              <span>Locked / Previews ({lockedCount})</span>
            </button>
          </div>

          {/* Sector / Type Filter Pills (if multiple exist) */}
          {vaultTypes.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Type:
              </span>
              <button
                type="button"
                onClick={() => setSelectedType('all')}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  selectedType === 'all'
                    ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                    : 'bg-[#F8FAFD] text-[#475569] hover:bg-[#EEF4FC] border border-[#DCE3EE] dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
                }`}
              >
                All
              </button>
              {vaultTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer capitalize ${
                    selectedType === type
                      ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                      : 'bg-[#F8FAFD] text-[#475569] hover:bg-[#EEF4FC] border border-[#DCE3EE] dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          )}

          {/* Reset Filters Shortcut */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#D6952F] hover:text-[#B87A22] hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          4. VAULTS DIRECTORY GRID
          ───────────────────────────────────────────────────────────── */}
      {!loading && !error && vaults.length > 0 && (
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
            Showing{' '}
            <span className="font-bold text-[#061B36] dark:text-white">
              {filteredVaults.length}
            </span>{' '}
            of <span className="font-bold text-[#061B36] dark:text-white">{vaults.length}</span>{' '}
            opportunity vaults
          </p>
        </div>
      )}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-[20px]" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={load} />
        </Card>
      ) : filteredVaults.length === 0 ? (
        <Card className="py-8">
          <EmptyState
            title="No matching vaults found"
            description={
              hasActiveFilters
                ? 'Try adjusting your search keywords, access status, or sector filters.'
                : 'Vaults will appear here when published.'
            }
            action={
              hasActiveFilters ? (
                <Button size="sm" onClick={resetFilters}>
                  Clear Filters
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVaults.map((v) => (
            <VaultCard
              key={v.id}
              vault={v}
              pricingGroup={pricing.find((g) => g.vault.id === v.id)}
            />
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          WHY OPPORTUNITY VAULTS EXPLAINER
          ───────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#061B36] via-[#0B2344] to-[#122D54] p-6 sm:p-8 text-white shadow-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#D6952F]/15 blur-3xl"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
              <HiSparkles className="h-3.5 w-3.5" />
              <span>Pre-Market Search Architecture</span>
            </div>
            <h3 className="font-sans text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Why Subscribe to an Opportunity Vault?
            </h3>
            <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
              Executive appointments are rarely listed on public portals. Gravitas Edge Opportunity
              Vaults curate verified requisitions 10–14 days prior to public disclosure, providing
              you direct, unmasked contact access to the corporate search committee.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/bundles"
              className="inline-flex items-center gap-2 rounded-xl border border-[#F0C27B]/40 bg-white/10 px-4 py-3 text-xs font-bold text-[#F0C27B] transition hover:bg-white/15 no-underline"
            >
              <HiGift className="h-3.5 w-3.5" />
              <span>Bundles &amp; Offers</span>
            </Link>
            <Link
              href="/vaults"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-5 py-3 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
            >
              <span>Explore Subscription Plans</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
