'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Country, State, City } from 'country-state-city';
import { fetchOpportunities, fetchVaultById, fetchVaultOpportunityCounts } from '@/lib/services';
import {
  Opportunity,
  OpportunityQuery,
  PaginatedResult,
  Vault,
  VaultOpportunityCount,
  Subscription,
} from '@/lib/types';
import {
  Button,
  Pagination,
  Skeleton,
  ErrorState,
  EmptyState,
  GridIcon,
  ListIcon,
  SlidersIcon,
  CloseIcon,
} from '@/components/ui';
import { LockIcon } from '@/components/ui';
import { displayExperience, formatDate, hasExperience, isMeaningful } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';
import { OPPORTUNITY_CATEGORIES, EMPLOYMENT_TYPES } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import { previousInternalRoute } from '@/lib/navigation';
import { canRevealCompanyExperience } from '@/lib/opportunity-access';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import { extractEmail, buildApplyMailto } from '@job-portal/shared';
import { HiSparkles } from 'react-icons/hi2';

const PAGE_SIZE = 12;
const LIST_STATE_KEY = 'ge-opps-list-state';
const READ_VIEW_KEY = 'opportunities-view';

type OpportunityView = 'grid' | 'list';
type SortOption = 'new' | 'exp' | 'expd';

interface SavedListState {
  search?: string;
  category?: string;
  employmentType?: string;
  country?: string;
  freePreview?: boolean;
  sort?: SortOption;
  sortBy?: string;
  page?: number;
  scrollY?: number;
}

function parseSort(s: SortOption): { sortBy: string; sortOrder: 'asc' | 'desc' } {
  if (s === 'exp') return { sortBy: 'minExperience', sortOrder: 'asc' };
  if (s === 'expd') return { sortBy: 'minExperience', sortOrder: 'desc' };
  return { sortBy: 'createdAt', sortOrder: 'desc' };
}

function readSavedListState(): SavedListState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(LIST_STATE_KEY);
    return raw ? (JSON.parse(raw) as SavedListState) : null;
  } catch {
    return null;
  }
}

function readInitialView(): OpportunityView {
  if (typeof window === 'undefined') return 'grid';
  try {
    if (window.sessionStorage.getItem(READ_VIEW_KEY) === 'list') return 'list';
  } catch {
    // Ignore storage failures.
  }
  return 'grid';
}

function titleOption(v: string) {
  return v.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatJobId(id: string): string {
  if (!id) return '';
  if (id.startsWith('GE-')) return id;
  if (id.length <= 10) return id.toUpperCase();
  return `GE-${id.slice(0, 7).toUpperCase()}`;
}

const COUNTRY_FLAGS: Record<string, string> = {
  'United Arab Emirates': '🇦🇪',
  UAE: '🇦🇪',
  'Saudi Arabia': '🇸🇦',
  Singapore: '🇸🇬',
  'United Kingdom': '🇬🇧',
  UK: '🇬🇧',
  Germany: '🇩🇪',
  Qatar: '🇶🇦',
  Kenya: '🇰🇪',
  Canada: '🇨🇦',
  'United States': '🇺🇸',
  USA: '🇺🇸',
  US: '🇺🇸',
  India: '🇮🇳',
  Australia: '🇦🇺',
  Oman: '🇴🇲',
  Nigeria: '🇳🇬',
};

function formatAgo(dateString?: string | null): string {
  if (!dateString) return 'Recent';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return 'Recent';
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return '1d ago';
  if (diffDays < 7) return `${diffDays}d ago`;
  const weeks = Math.floor(diffDays / 7);
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(diffDays / 30);
  return `${months}m ago`;
}

function ViewToggle({
  view,
  onChange,
}: {
  view: OpportunityView;
  onChange: (v: OpportunityView) => void;
}) {
  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-xl border border-[#E9E5DC] bg-white p-1 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]"
      role="group"
      aria-label="Choose view layout"
    >
      <button
        type="button"
        onClick={() => onChange('grid')}
        aria-pressed={view === 'grid'}
        aria-label="Grid view"
        title="Grid view"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6952F] ${
          view === 'grid'
            ? 'bg-[#061B36] text-white shadow-2xs dark:bg-[#1D3B66]'
            : 'text-[#5B6479] hover:bg-slate-100 hover:text-[#061B36] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
        }`}
      >
        <GridIcon className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => onChange('list')}
        aria-pressed={view === 'list'}
        aria-label="List view"
        title="List view"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6952F] ${
          view === 'list'
            ? 'bg-[#061B36] text-white shadow-2xs dark:bg-[#1D3B66]'
            : 'text-[#5B6479] hover:bg-slate-100 hover:text-[#061B36] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
        }`}
      >
        <ListIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

function OpportunityPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const vaultId = searchParams.get('vaultId') || '';
  const initialCountry = searchParams.get('country') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialSearch = searchParams.get('search') || '';
  const initialIndustry = searchParams.get('industry') || '';
  const initialSeniority = searchParams.get('seniority') || '';
  const initialFreePreview =
    searchParams.get('freePreview') === 'true' || searchParams.get('preview') === 'free';

  const { user, loading: authLoading, hasVaultAccess } = useAuth();

  const openOpportunity = useCallback(
    (id: string) => {
      router.push(`/opportunities/${id}`);
    },
    [router],
  );

  const [data, setData] = useState<PaginatedResult<Opportunity> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [vault, setVault] = useState<Vault | null>(null);

  const [search, setSearch] = useState(initialSearch);
  const [place, setPlace] = useState('');
  const [placeDropdownOpen, setPlaceDropdownOpen] = useState(false);
  const [selectedVaultId, setSelectedVaultId] = useState(initialFreePreview ? '' : vaultId);
  const [vaultCounts, setVaultCounts] = useState<VaultOpportunityCount[]>([]);
  const [category, setCategory] = useState(initialCategory);
  const [employmentType, setEmploymentType] = useState('');
  const [country, setCountry] = useState(initialCountry);
  const [industry, setIndustry] = useState(initialIndustry);
  const [seniority, setSeniority] = useState(initialSeniority);
  const [freePreviewOnly, setFreePreviewOnly] = useState(initialFreePreview);
  const [sort, setSort] = useState<SortOption>('new');
  const [page, setPage] = useState(1);
  const [view, setView] = useState<OpportunityView>(readInitialView);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const allCountries = useMemo(() => Country.getAllCountries(), []);
  const allStates = useMemo(() => State.getAllStates(), []);
  const allCities = useMemo(() => City.getAllCities(), []);

  const placeSuggestions = useMemo(() => {
    const q = place.trim().toLowerCase();
    if (!q) return [];

    const results: { label: string; sublabel: string; value: string; icon: string }[] = [];
    const seen = new Set<string>();
    const countryMap = new Map(allCountries.map((c) => [c.isoCode, c]));

    for (const o of data?.items || []) {
      for (const raw of [o.location, o.country]) {
        const val = (raw || '').trim();
        if (val && val.toLowerCase().includes(q)) {
          const key = val.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            results.push({ label: val, sublabel: 'Active Location', value: val, icon: '📍' });
          }
        }
        if (results.length >= 30) break;
      }
      if (results.length >= 30) break;
    }

    for (const c of allCountries) {
      if (c.name.toLowerCase().includes(q)) {
        const key = c.name.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          results.push({
            label: c.name,
            sublabel: 'Country',
            value: c.name,
            icon: c.flag || '🌐',
          });
        }
      }
      if (results.length >= 30) break;
    }

    if (q.length >= 2 && results.length < 30) {
      for (const s of allStates) {
        if (s.name.toLowerCase().includes(q)) {
          const parent = countryMap.get(s.countryCode);
          const key = `${s.name.toLowerCase()}|${s.countryCode}`;
          if (!seen.has(key)) {
            seen.add(key);
            results.push({
              label: s.name,
              sublabel: parent ? parent.name : s.countryCode,
              value: s.name,
              icon: parent?.flag || '📍',
            });
          }
        }
        if (results.length >= 30) break;
      }
    }

    if (q.length >= 2 && results.length < 30) {
      for (const city of allCities) {
        if (city.name.toLowerCase().includes(q)) {
          const parent = countryMap.get(city.countryCode);
          const key = `${city.name.toLowerCase()}|${city.countryCode}`;
          if (!seen.has(key)) {
            seen.add(key);
            results.push({
              label: city.name,
              sublabel: parent ? parent.name : city.countryCode,
              value: city.name,
              icon: parent?.flag || '🏙️',
            });
          }
        }
        if (results.length >= 30) break;
      }
    }

    return results;
  }, [allCountries, allStates, allCities, data?.items, place]);

  useEffect(() => {
    fetchVaultOpportunityCounts()
      .then((rows) => {
        if (Array.isArray(rows)) setVaultCounts(rows);
      })
      .catch(() => {});
  }, []);

  // Prevent background scrolling when mobile filter drawer is open & close on Escape
  useEffect(() => {
    if (!mobileFilterOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileFilterOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileFilterOpen]);

  const didRestore = useRef(false);
  const pendingScroll = useRef(0);
  const searchParamsStr = searchParams.toString();
  const prevSearchParamsRef = useRef(searchParamsStr);

  // Synchronize URL query parameters (e.g. clicking country links in Footer or Hero search)
  useEffect(() => {
    if (prevSearchParamsRef.current !== searchParamsStr) {
      prevSearchParamsRef.current = searchParamsStr;
      const targetCountry = searchParams.get('country') || '';
      const targetCategory = searchParams.get('category') || '';
      const targetSearch = searchParams.get('search') || '';
      const targetVaultId = searchParams.get('vaultId') || '';
      const targetIndustry = searchParams.get('industry') || '';
      const targetSeniority = searchParams.get('seniority') || '';
      const targetFreePreview =
        searchParams.get('freePreview') === 'true' || searchParams.get('preview') === 'free';

      setCountry(targetCountry);
      setCategory(targetCategory);
      setSearch(targetSearch);
      setSelectedVaultId(targetFreePreview ? '' : targetVaultId);
      setIndustry(targetIndustry);
      setSeniority(targetSeniority);
      setFreePreviewOnly(targetFreePreview);
      setPage(1);
      pendingScroll.current = 0;
    }
  }, [searchParamsStr, searchParams]);

  // Handle direct footer country selection event for instant reactive filtering
  useEffect(() => {
    const handleFooterCountry = (e: CustomEvent<string>) => {
      const selected = e.detail || '';
      setCountry(selected);
      setPage(1);
      pendingScroll.current = 0;
      const params = new URLSearchParams(window.location.search);
      if (selected) {
        params.set('country', selected);
      } else {
        params.delete('country');
      }
      params.delete('page');
      const qs = params.toString();
      prevSearchParamsRef.current = qs;
      router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('ge-filter-country' as any, handleFooterCountry as any);
    return () => {
      window.removeEventListener('ge-filter-country' as any, handleFooterCountry as any);
    };
  }, [router]);

  const handleViewChange = (v: OpportunityView) => {
    setView(v);
    try {
      window.sessionStorage.setItem(READ_VIEW_KEY, v);
    } catch {
      // Ignore storage failures.
    }
  };

  const hasActiveSubscription = user?.subscriptions?.some(
    (s: Subscription) => s.status === 'ACTIVE' && new Date(s.endDate) > new Date(),
  );
  const isSubscriber = Boolean(user && hasActiveSubscription);

  useEffect(() => {
    if (vaultId) {
      fetchVaultById(vaultId)
        .then(setVault)
        .catch(() => setVault(null));
    } else {
      setVault(null);
    }
  }, [vaultId]);

  const load = useCallback((opts: OpportunityQuery) => {
    setLoading(true);
    setError('');
    fetchOpportunities(opts)
      .then(setData)
      .catch((e) => {
        setError(getErrorMessage(e));
        setData(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!didRestore.current) {
      didRestore.current = true;
      if (typeof window !== 'undefined') {
        const prev = previousInternalRoute();
        const hasExplicitUrlParams = Boolean(
          searchParams.get('country') ||
          searchParams.get('category') ||
          searchParams.get('search') ||
          searchParams.get('vaultId') ||
          searchParams.get('industry') ||
          searchParams.get('seniority') ||
          searchParams.get('freePreview') ||
          searchParams.get('preview')
        );

        if (!hasExplicitUrlParams && prev && /^\/opportunities\/.+/.test(prev)) {
          const saved = readSavedListState();
          if (saved) {
            const savedSort: SortOption =
              saved.sort ||
              (saved.sortBy === 'minExperience' ? 'exp' : 'new');
            const next = {
              search: saved.search ?? '',
              category: saved.category ?? '',
              employmentType: saved.employmentType ?? '',
              country: saved.country ?? '',
              freePreview: Boolean(saved.freePreview),
              sort: savedSort,
              page: saved.page || 1,
            };
            const changed =
              next.search !== search ||
              next.category !== category ||
              next.employmentType !== employmentType ||
              next.country !== country ||
              next.freePreview !== freePreviewOnly ||
              next.sort !== sort ||
              next.page !== page;
            if (changed) {
              setSearch(next.search);
              setCategory(next.category);
              setEmploymentType(next.employmentType);
              setCountry(next.country);
              setFreePreviewOnly(next.freePreview);
              setSort(next.sort);
              setPage(next.page);
            }
            pendingScroll.current = Number(saved.scrollY || 0);
            if (changed) return;
          }
        } else if (hasExplicitUrlParams) {
          pendingScroll.current = 0;
        }
      }
    }

    const { sortBy: apiSortBy, sortOrder: apiSortOrder } = parseSort(sort);
    const placeText = place.trim();
    const matchedPlaceCountry = placeText
      ? allCountries.find((c) => c.name.toLowerCase() === placeText.toLowerCase())
      : undefined;
    const effectiveCountry = country || matchedPlaceCountry?.name || '';
    const effectiveSearch = matchedPlaceCountry
      ? search
      : [search.trim(), placeText].filter(Boolean).join(' ');

    load({
      page,
      limit: PAGE_SIZE,
      search: effectiveSearch,
      category,
      employmentType,
      country: effectiveCountry,
      ...(industry ? { industry } : {}),
      sortBy: apiSortBy,
      sortOrder: apiSortOrder,
      ...(freePreviewOnly ? { freePreview: true } : {}),
      ...(selectedVaultId && !freePreviewOnly ? { vaultId: selectedVaultId } : {}),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, category, employmentType, country, industry, sort, selectedVaultId, freePreviewOnly, load]);

  // Persist the listing context
  useEffect(() => {
    if (!data || typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(
        LIST_STATE_KEY,
        JSON.stringify({
          search,
          category,
          employmentType,
          country,
          freePreview: freePreviewOnly,
          sort,
          page,
          scrollY: window.scrollY,
        }),
      );
    } catch {
      // Ignore storage failures.
    }
  }, [data, search, category, employmentType, country, freePreviewOnly, sort, page]);

  // Scroll position capture
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let timer: number | undefined;
    const saveScroll = () => {
      try {
        const raw = window.sessionStorage.getItem(LIST_STATE_KEY);
        const cur = raw ? (JSON.parse(raw) as SavedListState) : {};
        cur.scrollY = window.scrollY;
        window.sessionStorage.setItem(LIST_STATE_KEY, JSON.stringify(cur));
      } catch {
        // Ignore storage failures.
      }
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(saveScroll, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      saveScroll();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Restore scroll position
  useEffect(() => {
    if (pendingScroll.current > 0) {
      const y = pendingScroll.current;
      pendingScroll.current = 0;
      window.scrollTo(0, y);
    }
  }, [data]);

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    setPage(1);
    const { sortBy: apiSortBy, sortOrder: apiSortOrder } = parseSort(sort);
    const placeText = place.trim();
    const matchedPlaceCountry = placeText
      ? allCountries.find((c) => c.name.toLowerCase() === placeText.toLowerCase())
      : undefined;
    const effectiveCountry = country || matchedPlaceCountry?.name || '';
    const effectiveSearch = matchedPlaceCountry
      ? search
      : [search.trim(), placeText].filter(Boolean).join(' ');

    load({
      page: 1,
      limit: PAGE_SIZE,
      search: effectiveSearch,
      category,
      employmentType,
      country: effectiveCountry,
      ...(industry ? { industry } : {}),
      sortBy: apiSortBy,
      sortOrder: apiSortOrder,
      ...(freePreviewOnly ? { freePreview: true } : {}),
      ...(selectedVaultId && !freePreviewOnly ? { vaultId: selectedVaultId } : {}),
    });
  };

  const toggleFreePreview = useCallback(
    (enabled: boolean) => {
      setFreePreviewOnly(enabled);
      if (enabled) setSelectedVaultId('');
      setPage(1);
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (enabled) {
          params.set('freePreview', 'true');
          params.delete('vaultId');
        } else {
          params.delete('freePreview');
          params.delete('preview');
        }
        params.delete('page');
        const qs = params.toString();
        prevSearchParamsRef.current = qs;
        router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
      }
    },
    [router],
  );

  const clearFilters = () => {
    setSearch('');
    setPlace('');
    setPlaceDropdownOpen(false);
    setSelectedVaultId('');
    setCategory('');
    setEmploymentType('');
    setCountry('');
    setIndustry('');
    setSeniority('');
    setFreePreviewOnly(false);
    setPage(1);
    if (searchParams.toString()) {
      prevSearchParamsRef.current = '';
      router.replace('/opportunities', { scroll: false });
    }
    const { sortBy: apiSortBy, sortOrder: apiSortOrder } = parseSort(sort);
    load({
      page: 1,
      limit: PAGE_SIZE,
      search: '',
      category: '',
      employmentType: '',
      country: '',
      sortBy: apiSortBy,
      sortOrder: apiSortOrder,
    });
  };

  const displayItems = useMemo(() => {
    if (!data?.items) return [];
    let items = [...data.items];
    if (freePreviewOnly) {
      items = items.filter((o) => !o.isPremium);
    }
    if (seniority) {
      items = items.filter((o) => {
        const minExp = o.minExperience ?? 0;
        if (seniority === 'executive') return minExp >= 15;
        if (seniority === 'leadership') return minExp >= 10 && minExp < 15;
        if (seniority === 'management') return minExp >= 5 && minExp < 10;
        if (seniority === 'early') return minExp < 5;
        return true;
      });
    }
    if (sort === 'exp') {
      return items.sort((a, b) => {
        const aExp = a.minExperience ?? 0;
        const bExp = b.minExperience ?? 0;
        return aExp - bExp;
      });
    }
    if (sort === 'expd') {
      return items.sort((a, b) => {
        const aExp = a.minExperience ?? 0;
        const bExp = b.minExperience ?? 0;
        return bExp - aExp;
      });
    }
    return items;
  }, [data?.items, seniority, sort]);

  const current = data?.meta.page ?? 1;
  const totalPages = data?.meta.totalPages ?? 1;
  const totalItems = data?.meta.totalItems ?? 0;
  const hasActiveFilters = Boolean(
    search ||
      place ||
      selectedVaultId ||
      category ||
      employmentType ||
      country ||
      industry ||
      seniority ||
      freePreviewOnly,
  );
  const activeFilterCount = [
    search,
    place,
    selectedVaultId,
    category,
    employmentType,
    country,
    freePreviewOnly ? 'freePreview' : '',
  ].filter(Boolean).length;

  const handleMobileApply = (e: React.FormEvent) => {
    e.preventDefault();
    setMobileFilterOpen(false);
    handleSearch(e);
  };

  const handleMobileReset = () => {
    clearFilters();
    setMobileFilterOpen(false);
  };

  // Available unique countries in current dataset
  const availableCountries = useMemo(() => {
    return allCountries.map((c) => c.name).sort((a, b) => a.localeCompare(b));
  }, [allCountries]);

  const countryFlagMap = useMemo(
    () => new Map(allCountries.map((c) => [c.name, c.flag])),
    [allCountries],
  );

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FEFDF9] dark:bg-[#06142A]">
        <div className="bg-gradient-to-b from-[#061B36] to-[#0A2645] py-16 px-4">
          <div className="mx-auto max-w-[1240px]">
            <div className="h-4 w-32 bg-white/20 rounded-md animate-pulse mb-3" />
            <div className="h-10 w-80 bg-white/20 rounded-lg animate-pulse" />
          </div>
        </div>
        <div className="mx-auto max-w-[1240px] px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-[#E9E5DC]/40 dark:bg-[#1E3557]/40 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FEFDF9] dark:bg-[#06142A] text-[#1A2236] dark:text-[#EAEFFB]">
      {/* ─────────────────────────────────────────────────────────────
          1. PAGE HEADER (MATCHING REDESIGN .pagehead)
          ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061B36] via-[#092244] to-[#0A2645] pb-12 pt-14 text-white isolate sm:pb-16 sm:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#15803D]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#D6952F]/15 blur-3xl"
        />

        <ScrollReveal className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <div className="mb-3 flex items-center gap-1.5 text-xs text-[#AEB9D6]">
            <Link
              href="/"
              className="text-[#F0C27B] hover:text-white transition-colors"
            >
              Home
            </Link>
            <span className="text-[#8C9AC0]">/</span>
            <span className="text-white">
              {freePreviewOnly
                ? 'Free Preview Opportunities'
                : vaultId
                  ? (vault?.name ?? 'Vault Opportunities')
                  : 'Opportunities'}
            </span>
          </div>

          {/* Eyebrow */}
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F0C27B]/30 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F0C27B]">
            <span>🌍 Global Executive Directory</span>
          </div>

          {/* Heading */}
          <h1 className="font-sans text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {freePreviewOnly
              ? 'Free Preview Opportunities'
              : vaultId
                ? `Opportunities in ${vault?.name ?? 'this vault'}`
                : isSubscriber
                  ? 'Subscriber Opportunity Access'
                  : 'Explore Global Opportunities'}
          </h1>

          {/* Subtitle */}
          <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-[#C9D3EA]">
            {vaultId
              ? 'Every opportunity below belongs to this Vault. Full company, experience, source, contact and application details are unlocked by your active subscription.'
              : isSubscriber
              ? 'You are viewing the live international opportunity database with full subscriber access. Direct recruiter details and application links are unlocked for your active vaults.'
              : 'Explore live international opportunities across North America, EMEA, GCC, and APAC. Filter by category, location, country, or keyword to discover your next global career opportunity.'}
          </p>

          {/* Quick International Corridor Filter Shortcuts */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F0C27B] mr-1">
              Global Corridors:
            </span>
            {[
              { label: '🇬🇧 London & UK', countryVal: 'United Kingdom', searchVal: 'London' },
              { label: '🇦🇪 UAE & Dubai', countryVal: 'United Arab Emirates', searchVal: '' },
              { label: '🇸🇦 Saudi & GCC', countryVal: 'Saudi Arabia', searchVal: '' },
              { label: '🇸🇬 Singapore', countryVal: 'Singapore', searchVal: '' },
              { label: '🇺🇸 United States', countryVal: 'United States', searchVal: '' },
              { label: '🇨🇦 Canada', countryVal: 'Canada', searchVal: '' },
              { label: '🇩🇪 Europe / Germany', countryVal: 'Germany', searchVal: '' },
            ].map((corridor) => {
              const active =
                country === corridor.countryVal &&
                (!corridor.searchVal || search === corridor.searchVal);
              return (
                <button
                  key={corridor.label}
                  type="button"
                  onClick={() => {
                    setCountry(corridor.countryVal);
                    setSearch(corridor.searchVal);
                    setPage(1);
                    const params = new URLSearchParams(window.location.search);
                    params.set('country', corridor.countryVal);
                    if (corridor.searchVal) params.set('search', corridor.searchVal);
                    else params.delete('search');
                    params.delete('page');
                    const qs = params.toString();
                    prevSearchParamsRef.current = qs;
                    router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer ${
                    active
                      ? 'bg-[#D6952F] text-[#061B36] border-[#D6952F] font-bold shadow-md'
                      : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                  }`}
                >
                  <span>{corridor.label}</span>
                </button>
              );
            })}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs text-[#F0C27B] hover:text-white underline ml-2 cursor-pointer"
              >
                Clear Filter
              </button>
            )}
          </div>

          {/* Non-Subscriber Informational Banner */}
          {!isSubscriber && !vaultId && (
            <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 rounded-xl border border-[#F0C27B]/50 bg-[#FBF0DE] p-4 text-xs sm:text-sm text-[#061B36] shadow-sm dark:bg-[#10243E] dark:border-[#D6952F]/40 dark:text-[#F0C27B]">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#061B36] text-[10px] text-white dark:bg-[#F0C27B] dark:text-[#061B36]">
                  ℹ
                </span>
                <span>
                  No subscription is required to browse the preview. Review current opportunities first and subscribe only if the access adds genuine value to your search.
                </span>
              </div>
              <Link
                href="/vaults"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#061B36] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#10243E] dark:bg-[#F0C27B] dark:text-[#061B36] transition-colors"
              >
                View Plans →
              </Link>
            </div>
          )}
        </ScrollReveal>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN LAYOUT (2-COLUMN GRID: FILTERS ON LEFT, OPP CARDS ON RIGHT)
          ───────────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[270px_1fr] items-start">
          {/* ═════════════════════════════════════════════════════════
              LEFT COLUMN: DESKTOP FILTERS ASIDE (hidden on mobile < lg)
              ═════════════════════════════════════════════════════════ */}
          <aside className="hidden lg:block lg:sticky lg:top-24 rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div className="flex items-center justify-between border-b border-[#E9E5DC] pb-3 mb-4 dark:border-[#1E3557]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#061B36] dark:text-white">
                Filter Roles
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-[#D6952F] hover:underline"
                >
                  Reset all
                </button>
              )}
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              {/* Access Tier: Free Preview Only */}
              <div>
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                  Access Type
                </span>
                <label
                  htmlFor="opp-filter-free-preview"
                  className={`flex items-start gap-2.5 rounded-xl border p-2.5 cursor-pointer transition ${
                    freePreviewOnly
                      ? 'border-[#D6952F] bg-[#D6952F]/10 dark:bg-[#D6952F]/15'
                      : 'border-[#E9E5DC] bg-[#FAF8F5] hover:border-[#D6952F]/50 dark:border-[#1E3557] dark:bg-[#081B33]'
                  }`}
                >
                  <input
                    id="opp-filter-free-preview"
                    type="checkbox"
                    checked={freePreviewOnly}
                    onChange={(e) => toggleFreePreview(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#D6952F] accent-[#D6952F] cursor-pointer"
                  />
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-[#061B36] dark:text-white">
                      Free Preview Only
                    </span>
                    <span className="block text-[10.5px] leading-snug text-[#5B6479] dark:text-slate-400">
                      Open roles viewable without a subscription
                    </span>
                  </div>
                </label>
              </div>

              {/* Keyword / Job ID */}
              <div>
                <label
                  htmlFor="opp-filter-search"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                >
                  Keyword or Job ID
                </label>
                <input
                  id="opp-filter-search"
                  type="text"
                  placeholder="e.g. Finance or GE-AE-3100"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                />
              </div>

              {/* Vault Selection */}
              {vaultCounts.length > 0 && (
                <div>
                  <label
                    htmlFor="opp-filter-vault"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                  >
                    Opportunity Vault
                  </label>
                  <select
                    id="opp-filter-vault"
                    value={selectedVaultId}
                    onChange={(e) => {
                      const nextVault = e.target.value;
                      setSelectedVaultId(nextVault);
                      if (nextVault) setFreePreviewOnly(false);
                      setPage(1);
                      const params = new URLSearchParams(window.location.search);
                      if (nextVault) {
                        params.set('vaultId', nextVault);
                        params.delete('freePreview');
                        params.delete('preview');
                      } else {
                        params.delete('vaultId');
                      }
                      params.delete('page');
                      const qs = params.toString();
                      prevSearchParamsRef.current = qs;
                      router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
                    }}
                    className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                  >
                    <option value="">All vaults</option>
                    {vaultCounts.map((vc) => (
                      <option key={vc.vaultId} value={vc.vaultId}>
                        {vc.vaultName} ({vc.count})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Place (Country, State, City) */}
              <div className="relative">
                <label
                  htmlFor="opp-filter-place"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                >
                  Place (City, State, Country)
                </label>
                <input
                  id="opp-filter-place"
                  type="text"
                  placeholder="Type a city, state, or country..."
                  value={place}
                  onFocus={() => {
                    if (place.trim().length > 0) setPlaceDropdownOpen(true);
                  }}
                  onBlur={() => {
                    setTimeout(() => setPlaceDropdownOpen(false), 150);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setPlaceDropdownOpen(false);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPlace(val);
                    setPlaceDropdownOpen(val.trim().length > 0);
                  }}
                  className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                />
                {placeDropdownOpen && place.trim().length > 0 && placeSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-52 overflow-y-auto rounded-xl border border-[#E9E5DC] bg-white p-1 shadow-lg dark:border-[#1E3557] dark:bg-[#081B33]">
                    {placeSuggestions.map((item) => (
                      <button
                        key={`${item.label}-${item.sublabel}`}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setPlace(item.value);
                          setPlaceDropdownOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[#061B36] hover:bg-[#FAF8F5] dark:text-slate-200 dark:hover:bg-[#13294B]"
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span className="shrink-0">{item.icon}</span>
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="shrink-0 text-[10px] text-[#8C9AC0]">{item.sublabel}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Country Selection */}
              <div>
                <label
                  htmlFor="opp-filter-country"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                >
                  Country
                </label>
                <select
                  id="opp-filter-country"
                  value={country}
                  onChange={(e) => {
                    const newCountry = e.target.value;
                    setCountry(newCountry);
                    setPage(1);
                    const params = new URLSearchParams(window.location.search);
                    if (newCountry) {
                      params.set('country', newCountry);
                    } else {
                      params.delete('country');
                    }
                    params.delete('page');
                    const qs = params.toString();
                    prevSearchParamsRef.current = qs;
                    router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
                  }}
                  className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                >
                  <option value="">All countries</option>
                  {availableCountries.map((c) => (
                    <option key={c} value={c}>
                      {countryFlagMap.get(c) || COUNTRY_FLAGS[c] || '🌐'} {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Industry / Category */}
              <div>
                <label
                  htmlFor="opp-filter-category"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                >
                  Industry / Sector
                </label>
                <select
                  id="opp-filter-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                >
                  <option value="">All industries</option>
                  {OPPORTUNITY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {titleOption(c)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Work Model / Employment Type */}
              <div>
                <label
                  htmlFor="opp-filter-type"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                >
                  Work Model
                </label>
                <select
                  id="opp-filter-type"
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                >
                  <option value="">Any model</option>
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {titleOption(t)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#061B36] py-2.5 text-xs sm:text-sm font-bold text-white shadow-2xs hover:bg-[#10243E] dark:bg-[#1D3B66] dark:hover:bg-[#254A7F] transition-colors"
                >
                  Apply Filters
                </button>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="w-full rounded-xl border border-[#E9E5DC] bg-white py-2 text-xs font-semibold text-[#5B6479] hover:bg-slate-50 dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-slate-300 dark:hover:bg-[#152E50] transition-colors"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </form>
          </aside>

          {/* ═════════════════════════════════════════════════════════
              MOBILE FILTER SIDEBAR DRAWER (< lg)
              ═════════════════════════════════════════════════════════ */}
          {mobileFilterOpen && (
            <div
              className="fixed inset-0 z-50 lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Filter opportunities"
            >
              {/* Backdrop overlay */}
              <div
                className="fixed inset-0 bg-[#061B36]/60 backdrop-blur-xs transition-opacity"
                onClick={() => setMobileFilterOpen(false)}
                aria-hidden="true"
              />

              {/* Slide-over sidebar container */}
              <div className="fixed inset-y-0 left-0 flex max-w-full pr-10">
                <div className="relative w-screen max-w-xs sm:max-w-sm bg-white dark:bg-[#0A1E38] shadow-2xl flex flex-col border-r border-[#E9E5DC] dark:border-[#1E3557]">
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between border-b border-[#E9E5DC] px-5 py-4 dark:border-[#1E3557]">
                    <div className="flex items-center gap-2">
                      <SlidersIcon className="h-4 w-4 text-[#D6952F]" />
                      <h2 className="text-sm font-bold uppercase tracking-wider text-[#061B36] dark:text-white">
                        Filter Roles
                      </h2>
                      {activeFilterCount > 0 && (
                        <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D6952F] px-1.5 text-[10px] font-bold text-white">
                          {activeFilterCount}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileFilterOpen(false)}
                      className="rounded-lg p-1.5 text-[#5B6479] hover:bg-slate-100 hover:text-[#061B36] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
                      aria-label="Close filter drawer"
                    >
                      <CloseIcon className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Drawer Form Fields */}
                  <form
                    onSubmit={handleMobileApply}
                    className="flex-1 overflow-y-auto px-5 py-5 space-y-4"
                  >
                    {/* Access Tier: Free Preview Only */}
                    <div>
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                        Access Type
                      </span>
                      <label
                        htmlFor="m-filter-free-preview"
                        className={`flex items-start gap-2.5 rounded-xl border p-2.5 cursor-pointer transition ${
                          freePreviewOnly
                            ? 'border-[#D6952F] bg-[#D6952F]/10 dark:bg-[#D6952F]/15'
                            : 'border-[#E9E5DC] bg-[#FAF8F5] hover:border-[#D6952F]/50 dark:border-[#1E3557] dark:bg-[#081B33]'
                        }`}
                      >
                        <input
                          id="m-filter-free-preview"
                          type="checkbox"
                          checked={freePreviewOnly}
                          onChange={(e) => toggleFreePreview(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-[#D6952F] accent-[#D6952F] cursor-pointer"
                        />
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-[#061B36] dark:text-white">
                            Free Preview Only
                          </span>
                          <span className="block text-[10.5px] leading-snug text-[#5B6479] dark:text-slate-400">
                            Open roles viewable without a subscription
                          </span>
                        </div>
                      </label>
                    </div>

                    {/* Keyword / Job ID */}
                    <div>
                      <label
                        htmlFor="m-filter-search"
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                      >
                        Keyword or Job ID
                      </label>
                      <input
                        id="m-filter-search"
                        type="text"
                        placeholder="e.g. Finance or GE-AE-3100"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                      />
                    </div>

                    {/* Vault Selection */}
                    {vaultCounts.length > 0 && (
                      <div>
                        <label
                          htmlFor="m-filter-vault"
                          className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                        >
                          Opportunity Vault
                        </label>
                        <select
                          id="m-filter-vault"
                          value={selectedVaultId}
                          onChange={(e) => {
                            const nextVault = e.target.value;
                            setSelectedVaultId(nextVault);
                            if (nextVault) setFreePreviewOnly(false);
                            setPage(1);
                            const params = new URLSearchParams(window.location.search);
                            if (nextVault) {
                              params.set('vaultId', nextVault);
                              params.delete('freePreview');
                              params.delete('preview');
                            } else {
                              params.delete('vaultId');
                            }
                            params.delete('page');
                            const qs = params.toString();
                            prevSearchParamsRef.current = qs;
                            router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
                          }}
                          className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                        >
                          <option value="">All vaults</option>
                          {vaultCounts.map((vc) => (
                            <option key={vc.vaultId} value={vc.vaultId}>
                              {vc.vaultName} ({vc.count})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Place (City, State, Country) */}
                    <div>
                      <label
                        htmlFor="m-filter-place"
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                      >
                        Place (City, State, Country)
                      </label>
                      <input
                        id="m-filter-place"
                        type="text"
                        placeholder="Type a city, state, or country..."
                        value={place}
                        onChange={(e) => setPlace(e.target.value)}
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                      />
                    </div>

                    {/* Country Selection */}
                    <div>
                      <label
                        htmlFor="m-filter-country"
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                      >
                        Country
                      </label>
                      <select
                        id="m-filter-country"
                        value={country}
                        onChange={(e) => {
                          const newCountry = e.target.value;
                          setCountry(newCountry);
                          setPage(1);
                          const params = new URLSearchParams(window.location.search);
                          if (newCountry) {
                            params.set('country', newCountry);
                          } else {
                            params.delete('country');
                          }
                          params.delete('page');
                          const qs = params.toString();
                          prevSearchParamsRef.current = qs;
                          router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
                        }}
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                      >
                        <option value="">All countries</option>
                        {availableCountries.map((c) => (
                          <option key={c} value={c}>
                            {countryFlagMap.get(c) || COUNTRY_FLAGS[c] || '🌐'} {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Industry / Category */}
                    <div>
                      <label
                        htmlFor="m-filter-category"
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                      >
                        Industry / Sector
                      </label>
                      <select
                        id="m-filter-category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                      >
                        <option value="">All industries</option>
                        {OPPORTUNITY_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {titleOption(c)}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Work Model / Employment Type */}
                    <div>
                      <label
                        htmlFor="m-filter-type"
                        className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400"
                      >
                        Work Model
                      </label>
                      <select
                        id="m-filter-type"
                        value={employmentType}
                        onChange={(e) => setEmploymentType(e.target.value)}
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs font-medium text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white sm:text-sm"
                      >
                        <option value="">Any model</option>
                        {EMPLOYMENT_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {titleOption(t)}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 space-y-2 border-t border-[#E9E5DC] dark:border-[#1E3557]">
                      <button
                        type="submit"
                        className="w-full rounded-xl bg-[#061B36] py-3 text-xs sm:text-sm font-bold text-white shadow-2xs hover:bg-[#10243E] dark:bg-[#1D3B66] dark:hover:bg-[#254A7F] transition-colors"
                      >
                        Apply Filters
                      </button>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={handleMobileReset}
                          className="w-full rounded-xl border border-[#E9E5DC] bg-white py-2 text-xs font-semibold text-[#5B6479] hover:bg-slate-50 dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-slate-300 dark:hover:bg-[#152E50] transition-colors"
                        >
                          Reset filters
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ═════════════════════════════════════════════════════════
              RIGHT COLUMN: RESULTS LIST / CARDS (.cols-opp)
              ═════════════════════════════════════════════════════════ */}
          <main className="min-w-0">
            {/* Results Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9E5DC] pb-3 mb-6 dark:border-[#1E3557]">
              <div className="flex items-center gap-2.5">
                {/* Mobile Filter Button (< lg) */}
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  aria-label="Open filter sidebar"
                  className="inline-flex lg:hidden items-center gap-2 rounded-xl border border-[#E9E5DC] bg-white px-3 py-1.5 text-xs font-bold text-[#061B36] shadow-2xs hover:border-[#D6952F] hover:text-[#D6952F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6952F] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white dark:hover:border-[#D6952F] transition-colors"
                >
                  <SlidersIcon className="h-4 w-4 text-[#D6952F]" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#D6952F] px-1 text-[10px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                <div>
                  <span className="text-sm font-bold text-[#061B36] dark:text-white">
                    {!loading && (
                      <>
                        {totalItems} {totalItems === 1 ? 'opportunity' : 'opportunities'}
                      </>
                    )}
                  </span>
                  {country && (
                    <span className="ml-2 text-xs text-[#5B6479] dark:text-slate-400">
                      in <strong>{country}</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <ViewToggle view={view} onChange={handleViewChange} />
                <select
                  id="sSort"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as SortOption);
                    setPage(1);
                  }}
                  aria-label="Sort opportunities"
                  className="rounded-full border border-[#E9E5DC] bg-white px-4 py-1.5 text-xs font-semibold text-[#061B36] shadow-2xs hover:border-[#D6952F] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white cursor-pointer"
                >
                  <option value="new">Newest first</option>
                  <option value="exp">Experience: low to high</option>
                  <option value="expd">Experience: high to low</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5 mb-5">
                {freePreviewOnly && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/35 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    ✨ Free Preview Only
                    <button
                      type="button"
                      onClick={() => toggleFreePreview(false)}
                      aria-label="Remove Free Preview filter"
                      className="text-emerald-700 hover:text-[#061B36] dark:text-emerald-300 dark:hover:text-white cursor-pointer"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedVaultId && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6952F]/10 border border-[#D6952F]/35 px-2.5 py-1 text-[11px] font-semibold text-[#9C6424] dark:text-[#F0C27B]">
                    Vault:{' '}
                    {vaultCounts.find((v) => v.vaultId === selectedVaultId)?.vaultName ||
                      vault?.name ||
                      'Selected'}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVaultId('');
                        setPage(1);
                        const params = new URLSearchParams(window.location.search);
                        params.delete('vaultId');
                        params.delete('page');
                        const qs = params.toString();
                        prevSearchParamsRef.current = qs;
                        router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
                      }}
                      aria-label="Remove vault filter"
                      className="text-[#9C6424] hover:text-[#061B36] dark:text-[#F0C27B] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {place && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-1 text-[11px] font-medium text-[#061B36] dark:bg-[#0E2340] dark:border-[#1E3557] dark:text-slate-200">
                    Place: &ldquo;{place}&rdquo;
                    <button
                      type="button"
                      onClick={() => {
                        setPlace('');
                        setPage(1);
                      }}
                      aria-label="Remove place filter"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {search && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-1 text-[11px] font-medium text-[#061B36] dark:bg-[#0E2340] dark:border-[#1E3557] dark:text-slate-200">
                    Keyword: &ldquo;{search}&rdquo;
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        handleSearch();
                      }}
                      aria-label="Remove search filter"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {country && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-1 text-[11px] font-medium text-[#061B36] dark:bg-[#0E2340] dark:border-[#1E3557] dark:text-slate-200">
                    {COUNTRY_FLAGS[country] || '🌐'} {country}
                    <button
                      type="button"
                      onClick={() => {
                        setCountry('');
                        setPage(1);
                        const params = new URLSearchParams(window.location.search);
                        params.delete('country');
                        params.delete('page');
                        const qs = params.toString();
                        prevSearchParamsRef.current = qs;
                        router.replace(`/opportunities${qs ? `?${qs}` : ''}`, { scroll: false });
                      }}
                      aria-label="Remove country filter"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {category && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-1 text-[11px] font-medium text-[#061B36] dark:bg-[#0E2340] dark:border-[#1E3557] dark:text-slate-200">
                    {titleOption(category)}
                    <button
                      type="button"
                      onClick={() => setCategory('')}
                      aria-label="Remove category filter"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {employmentType && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-1 text-[11px] font-medium text-[#061B36] dark:bg-[#0E2340] dark:border-[#1E3557] dark:text-slate-200">
                    {titleOption(employmentType)}
                    <button
                      type="button"
                      onClick={() => setEmploymentType('')}
                      aria-label="Remove employment type filter"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {industry && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-1 text-[11px] font-medium text-[#061B36] dark:bg-[#0E2340] dark:border-[#1E3557] dark:text-slate-200">
                    {industry}
                    <button
                      type="button"
                      onClick={() => setIndustry('')}
                      aria-label="Remove industry filter"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {seniority && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-1 text-[11px] font-medium text-[#061B36] dark:bg-[#0E2340] dark:border-[#1E3557] dark:text-slate-200">
                    {titleOption(seniority)}
                    <button
                      type="button"
                      onClick={() => setSeniority('')}
                      aria-label="Remove seniority filter"
                      className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white"
                    >
                      <CloseIcon className="h-3 w-3" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[11px] font-bold text-[#D6952F] hover:underline ml-1"
                >
                  Reset all
                </button>
              </div>
            )}

            {/* Content States */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-56 rounded-2xl border border-[#E9E5DC] bg-white p-5 animate-pulse dark:border-[#1E3557] dark:bg-[#0E2340]"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-[#E9E5DC] bg-white p-8 dark:border-[#1E3557] dark:bg-[#0E2340]">
                <ErrorState message={error} onRetry={() => handleSearch()} />
              </div>
            ) : !data || displayItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E9E5DC] bg-white p-10 text-center dark:border-[#1E3557] dark:bg-[#0E2340]">
                <EmptyState
                  title="No live opportunities match these filters"
                  description="Try widening the search keywords, changing the country selection, or clearing active filters."
                  action={
                    <Button variant="outline" onClick={clearFilters}>
                      Clear all filters
                    </Button>
                  }
                />
              </div>
            ) : (
              <>
                {/* ─── GRID VIEW ────────────────────────────────────── */}
                {view === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-5">
                    {displayItems.map((o, idx) => {
                      const canReveal = canRevealCompanyExperience(o, hasVaultAccess);
                      const isFull = o.isFullAccess;
                      const email = extractEmail(o.applicationContact, o.applicationUrl);
                      const flag = (o.country && COUNTRY_FLAGS[o.country]) || '🌐';

                      return (
                        <ScrollReveal key={o.id} delay={(idx % 2) * 80} className="h-full">
                        <article
                          onClick={() => openOpportunity(o.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openOpportunity(o.id);
                            }
                          }}
                          role="link"
                          tabIndex={0}
                          className={`group relative flex flex-col justify-between rounded-xl sm:rounded-2xl border border-[#E9E5DC] border-l-4 ${
                            isFull
                              ? 'border-l-[#22C55E] dark:border-l-[#22C55E]'
                              : 'border-l-[#D6952F] dark:border-l-[#F0C27B]'
                          } bg-white px-3 py-2.5 sm:p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-[#1E3557] dark:bg-[#0E2340] cursor-pointer`}
                        >
                          <div>
                            {/* Top row: Location chip + Job ID */}
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-semibold text-[#061B36] border border-[#E9E5DC] dark:bg-[#152943] dark:border-[#1E3557] dark:text-slate-200 truncate">
                                <span>{flag}</span>
                                <span className="truncate">
                                  {o.location ? `${o.location}, ` : ''}
                                  {o.country}
                                </span>
                              </span>
                              <span className="font-mono text-[10px] sm:text-[11px] font-bold text-[#8C9AC0] shrink-0">
                                {formatJobId(o.id)}
                              </span>
                            </div>

                            {/* Job Title & Live indicator */}
                            <div className="mt-1.5 sm:mt-3 flex items-center sm:items-start justify-between gap-2 sm:gap-3">
                              <h3 className="font-sans text-[13.5px] sm:text-[16px] font-bold leading-snug text-[#061B36] group-hover:text-[#D6952F] transition-colors dark:text-white truncate sm:whitespace-normal">
                                {o.title}
                              </h3>
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                                Live
                              </span>
                            </div>

                            {/* Metadata list */}
                            <div className="mt-1 sm:mt-3 flex flex-nowrap sm:flex-wrap items-center gap-x-2.5 sm:gap-x-3 gap-y-1 text-[11px] sm:text-xs text-[#5B6479] dark:text-slate-400 overflow-hidden">
                              {o.industry && (
                                <span className="inline-flex items-center gap-1 shrink-0 truncate max-w-[130px] sm:max-w-none">
                                  <span>💼</span>
                                  <span className="truncate">{o.industry}</span>
                                </span>
                              )}
                              {hasExperience(o.experienceText, o.minExperience, o.maxExperience) && (
                                <span className="inline-flex items-center gap-1 shrink-0">
                                  <span>⏳</span>
                                  <span>
                                    {displayExperience(o.experienceText, o.minExperience, o.maxExperience)}
                                  </span>
                                </span>
                              )}
                              {o.employmentType && (
                                <span className="hidden sm:inline-flex items-center gap-1">
                                  <span>🏢</span>
                                  <span>{titleOption(o.employmentType)}</span>
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-[#8C9AC0] shrink-0">
                                <span>🗓</span>
                                <span>{formatAgo(o.publishedDate || o.createdAt)}</span>
                              </span>
                            </div>

                            {/* Compensation / Salary */}
                            <div className="mt-1 sm:mt-3">
                              {isMeaningful(o.salary) ? (
                                <p className="text-[11.5px] sm:text-sm font-bold text-[#061B36] dark:text-emerald-400 truncate">
                                  {o.salary}
                                </p>
                              ) : (
                                <p className="hidden sm:block text-xs text-[#8C9AC0] italic">
                                  Compensation not disclosed
                                </p>
                              )}
                            </div>

                            {/* Vault tags */}
                            {o.vaults && o.vaults.length > 0 && (
                              <div className="hidden sm:flex mt-3 flex-wrap gap-1">
                                {o.vaults.map((v) => (
                                  <span
                                    key={v.id}
                                    className="rounded bg-[#061B36] px-2 py-0.5 text-[10px] font-semibold text-white dark:bg-[#1D3B66]"
                                  >
                                    {v.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Bottom Action / Lock Row */}
                          <div className="mt-2 sm:mt-4 pt-2 sm:pt-3 border-t border-[#E9E5DC] dark:border-[#1E3557] flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                            {isFull ? (
                              <>
                                <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 truncate">
                                  ✓ <span className="sm:hidden">Unlocked</span><span className="hidden sm:inline">Unlocked Subscriber Access</span>
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <Link
                                    href={user ? `/dashboard/opportunities/${o.id}` : '/login'}
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#061B36]/15 bg-[#061B36] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-[#F0C27B] hover:bg-[#102E57] transition-colors no-underline"
                                  >
                                    <HiSparkles className="h-3 w-3" />
                                    <span className="hidden sm:inline">AI Analytics</span>
                                    <span className="sm:hidden">AI Fit</span>
                                  </Link>
                                  {email ? (
                                    <a
                                      href={buildApplyMailto(email, {
                                        title: o.title,
                                        company: canReveal ? o.company : undefined,
                                      })}
                                      onClick={(e) => e.stopPropagation()}
                                      className="inline-flex items-center gap-1 rounded-lg bg-[#22C55E] px-2.5 py-0.5 sm:px-3 sm:py-1 font-bold text-white hover:bg-emerald-600 transition-colors"
                                    >
                                      Apply →
                                    </a>
                                  ) : (
                                    <span className="text-[10px] text-[#8C9AC0]">
                                      Direct Pathway
                                    </span>
                                  )}
                                </div>
                              </>
                            ) : (
                              <>
                                <span className="text-[10px] sm:text-[11px] text-[#5B6479] dark:text-slate-400 flex items-center gap-1 truncate">
                                  <span>🔒</span>
                                  <span className="truncate">
                                    {o.applicationContact ? 'Direct hiring contact' : 'Application pathway'} available
                                  </span>
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <Link
                                    href={user ? `/dashboard/opportunities/${o.id}` : '/login'}
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#061B36]/15 bg-[#061B36] px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-[#F0C27B] hover:bg-[#102E57] transition-colors no-underline"
                                  >
                                    <HiSparkles className="h-3 w-3" />
                                    <span className="hidden sm:inline">AI Analytics</span>
                                    <span className="sm:hidden">AI Fit</span>
                                  </Link>
                                  <Link
                                    href="/vaults"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#F0C27B] px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10.5px] sm:text-xs font-bold text-[#061B36] hover:bg-[#D6952F] transition-colors"
                                  >
                                    <LockIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                                    Unlock
                                  </Link>
                                </div>
                              </>
                            )}
                          </div>
                        </article>
                        </ScrollReveal>
                      );
                    })}
                  </div>
                ) : (
                  /* ─── LIST VIEW ────────────────────────────────────── */
                  <div className="space-y-4">
                    {displayItems.map((o, idx) => {
                      const canReveal = canRevealCompanyExperience(o, hasVaultAccess);
                      const isFull = o.isFullAccess;
                      const email = extractEmail(o.applicationContact, o.applicationUrl);
                      const flag = (o.country && COUNTRY_FLAGS[o.country]) || '🌐';

                      return (
                        <ScrollReveal key={o.id} delay={Math.min(idx * 50, 250)}>
                        <article
                          onClick={() => openOpportunity(o.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openOpportunity(o.id);
                            }
                          }}
                          role="link"
                          tabIndex={0}
                          className={`group relative flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-[#E9E5DC] border-l-4 ${
                            isFull
                              ? 'border-l-[#22C55E] dark:border-l-[#22C55E]'
                              : 'border-l-[#D6952F] dark:border-l-[#F0C27B]'
                          } bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-[#1E3557] dark:bg-[#0E2340] cursor-pointer`}
                        >
                          <div className="flex-1 min-w-0">
                            {/* Top row */}
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#061B36] border border-[#E9E5DC] dark:bg-[#152943] dark:border-[#1E3557] dark:text-slate-200">
                                <span>{flag}</span>
                                <span>{o.country}</span>
                              </span>
                              <span className="font-mono text-[11px] font-bold text-[#8C9AC0]">
                                {formatJobId(o.id)}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                                Live
                              </span>
                            </div>

                            {/* Job Title */}
                            <h3 className="mt-2 font-sans text-[16px] font-bold text-[#061B36] group-hover:text-[#D6952F] transition-colors dark:text-white leading-snug">
                              {o.title}
                            </h3>

                            {/* Meta */}
                            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#5B6479] dark:text-slate-400">
                              {o.industry && <span>💼 {o.industry}</span>}
                              {hasExperience(o.experienceText, o.minExperience, o.maxExperience) && (
                                <span>
                                  ⏳ {displayExperience(o.experienceText, o.minExperience, o.maxExperience)}
                                </span>
                              )}
                              {o.employmentType && <span>🏢 {titleOption(o.employmentType)}</span>}
                              <span className="text-[#8C9AC0]">
                                🗓 {formatAgo(o.publishedDate || o.createdAt)}
                              </span>
                            </div>
                          </div>

                          {/* Right Side: Compensation & Unlock CTA */}
                          <div className="flex flex-row md:flex-col items-start md:items-end justify-between md:justify-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-[#E9E5DC] dark:border-[#1E3557]">
                            <div className="text-left md:text-right">
                              {isMeaningful(o.salary) ? (
                                <p className="text-sm font-bold text-[#061B36] dark:text-emerald-400">
                                  {o.salary}
                                </p>
                              ) : (
                                <p className="text-xs text-[#8C9AC0] italic">
                                  Compensation not disclosed
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={user ? `/dashboard/opportunities/${o.id}` : '/login'}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#061B36] px-3 py-1.5 text-xs font-bold text-[#F0C27B] hover:bg-[#102E57] transition-colors no-underline"
                              >
                                <HiSparkles className="h-3.5 w-3.5" />
                                AI Analytics
                              </Link>
                              {isFull ? (
                                email ? (
                                  <a
                                    href={buildApplyMailto(email, {
                                      title: o.title,
                                      company: canReveal ? o.company : undefined,
                                    })}
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#22C55E] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 transition-colors"
                                  >
                                    Apply →
                                  </a>
                                ) : (
                                  <span className="text-xs font-semibold text-emerald-600">
                                    Unlocked
                                  </span>
                                )
                              ) : (
                                <Link
                                  href="/vaults"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#F0C27B] px-3.5 py-1.5 text-xs font-bold text-[#061B36] hover:bg-[#D6952F] transition-colors"
                                >
                                  <LockIcon className="h-3.5 w-3.5" />
                                  Unlock
                                </Link>
                              )}
                            </div>
                          </div>
                        </article>
                        </ScrollReveal>
                      );
                    })}
                  </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex justify-center">
                    <Pagination
                      currentPage={current}
                      totalPages={totalPages}
                      onPageChange={(p) => {
                        setPage(p);
                        window.scrollTo({ top: 200, behavior: 'smooth' });
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          3. NEXT STEP / CTA SECTION (.banner)
          ───────────────────────────────────────────────────────────── */}
      <section className="border-t border-[#E9E5DC] bg-[#FAF8F5] py-14 dark:border-[#1E3557] dark:bg-[#07172B]">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
          <div className="rounded-2xl border border-[#F0C27B]/60 bg-gradient-to-br from-[#FBF0DE] to-[#FFF9F0] p-7 sm:p-10 shadow-sm dark:from-[#0E2340] dark:to-[#081B33] dark:border-[#D6952F]/30">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D6952F] dark:text-[#F0C27B]">
                  Next Step
                </span>
                <h2 className="mt-1 font-sans text-2xl sm:text-3xl font-extrabold text-[#061B36] dark:text-white">
                  {vaultId
                    ? 'Everything here belongs to this Opportunity Vault.'
                    : isSubscriber
                    ? 'You have active subscriber access.'
                    : 'Found the opportunities relevant to your search?'}
                </h2>
                <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#5B6479] dark:text-slate-300 leading-relaxed">
                  {vaultId
                    ? `Explore the complete Opportunity Vaults and Plans to manage access to ${vault?.name ?? 'this vault'}.`
                    : isSubscriber
                    ? 'You can view full hiring contacts, recruiter emails, and application routes across all your active vaults.'
                    : 'Subscribe to an Opportunity Vault to unlock direct hiring contacts, recruiter emails, and application routes. If the preview does not fit your search, there is no need to subscribe.'}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-3">
                <Link
                  href={vaultId ? `/vaults/${vaultId}` : '/vaults'}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#061B36] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#10243E] dark:bg-[#F0C27B] dark:text-[#061B36] dark:hover:bg-[#D6952F] transition-all hover:-translate-y-0.5"
                >
                  {vaultId ? `Manage ${vault?.name ?? 'Vault'} access` : 'View Vaults & Plans →'}
                </Link>
                <Link
                  href="/vaults"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9E5DC] bg-white px-5 py-3 text-sm font-bold text-[#061B36] hover:bg-slate-50 dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white dark:hover:bg-[#152E50] transition-colors"
                >
                  All Opportunity Vaults
                </Link>
              </div>
            </div>

            {!isSubscriber && !vaultId && (
              <div className="mt-8 border-t border-[#F0C27B]/30 pt-4 text-xs text-[#8C9AC0] dark:text-slate-400">
                <p>
                  Explore first. Decide for yourself. Subscribe only if the opportunity information adds genuine value to your career search.
                </p>
              </div>
            )}
          </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}

function OpportunityPageWrapper() {
  const searchParams = useSearchParams();
  const searchKey = searchParams.toString();
  return <OpportunityPageContent key={searchKey} />;
}

export default function FreePreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FEFDF9] dark:bg-[#06142A]">
          <div className="bg-gradient-to-b from-[#061B36] to-[#0A2645] py-16 px-4">
            <div className="mx-auto max-w-[1240px]">
              <div className="h-4 w-32 bg-white/20 rounded-md animate-pulse mb-3" />
              <div className="h-10 w-80 bg-white/20 rounded-lg animate-pulse" />
            </div>
          </div>
          <div className="mx-auto max-w-[1240px] px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-48 rounded-2xl bg-[#E9E5DC]/40 dark:bg-[#1E3557]/40 animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <OpportunityPageWrapper />
    </Suspense>
  );
}
