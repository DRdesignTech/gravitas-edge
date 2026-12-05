'use client';

import { useState, useMemo, useEffect, useCallback, useRef, type MouseEvent } from 'react';
import Link from 'next/link';
import { Country, State, City } from 'country-state-city';
import { Opportunity, Vault, VaultOpportunityCount, OpportunityQuery, PaginatedResult } from '@/lib/types';
import { Skeleton, ErrorState } from '@/components/ui';
import { fetchOpportunities, fetchVaultOpportunityCounts } from '@/lib/services';
import Eyebrow from './Eyebrow';
import ScrollReveal from './ScrollReveal';
import PreviewOpportunityCard3D from './PreviewOpportunityCard3D';
import MobileInfiniteCarousel from './MobileInfiniteCarousel';
import {
  HiBriefcase,
  HiBuildingOffice2,
  HiClock,
  HiLockClosed,
  HiLockOpen,
  HiSparkles,
  HiArrowRight,
  HiShieldCheck,
  HiXMark,
  HiMapPin,
  HiCheckBadge,
  HiGlobeAlt,
  HiBanknotes,
  HiCursorArrowRays,
  HiMagnifyingGlass,
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight,
} from 'react-icons/hi2';

const COUNTRY_FLAGS: Record<string, string> = {
  'United Arab Emirates': '🇦🇪',
  'UAE': '🇦🇪',
  'Saudi Arabia': '🇸🇦',
  'Singapore': '🇸🇬',
  'United Kingdom': '🇬🇧',
  'UK': '🇬🇧',
  'Germany': '🇩🇪',
  'Qatar': '🇶🇦',
  'Kenya': '🇰🇪',
  'Canada': '🇨🇦',
  'United States': '🇺🇸',
  'USA': '🇺🇸',
  'US': '🇺🇸',
  'India': '🇮🇳',
  'Australia': '🇦🇺',
  'Oman': '🇴🇲',
  'Nigeria': '🇳🇬',
};

type PreviewTab = 'all' | 'london' | 'uae' | 'global' | 'apac';

const TABS: { key: PreviewTab; label: string; badge?: string; icon?: React.ReactNode }[] = [
  { key: 'all', label: 'All Opportunities' },
  {
    key: 'london',
    label: 'London Opportunities',
    icon: <HiMapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  {
    key: 'uae',
    label: 'UAE & GCC Corridors',
    badge: 'Priority',
    icon: <HiBuildingOffice2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  {
    key: 'global',
    label: 'All International Corridors',
    icon: <HiGlobeAlt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
  {
    key: 'apac',
    label: 'Asia-Pacific Hubs',
    icon: <HiMapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  },
];

function formatAgo(dateString?: string | null): string {
  if (!dateString) return 'Recent';
  const d = new Date(dateString);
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

function formatExp(o: Opportunity): string {
  if (o.minExperience != null && o.maxExperience != null) {
    return `${o.minExperience}–${o.maxExperience} yrs`;
  }
  if (o.minExperience != null) {
    return `${o.minExperience}+ yrs`;
  }
  if (o.maxExperience != null) {
    return `Up to ${o.maxExperience} yrs`;
  }
  if (o.experienceText) return o.experienceText;
  return 'Executive exp.';
}

const ROI_CARDS = [
  {
    icon: <HiBriefcase className="h-5 w-5" aria-hidden="true" />,
    badge: 'All-in-One Access',
    title: 'One Platform, Multiple Opportunities',
    description:
      'Access curated specialist, leadership, and executive roles across industries in one unified platform.',
  },
  {
    icon: <HiGlobeAlt className="h-5 w-5" aria-hidden="true" />,
    badge: '24+ Countries',
    title: 'Single Plan, Multi-Country Access',
    description:
      'One transparent tier unlocks London (£80k–£200k), UAE (AED 35k–80k/mo tax-free), and global roles together.',
  },
  {
    icon: <HiCursorArrowRays className="h-5 w-5" aria-hidden="true" />,
    badge: '0 ATS Filters',
    title: 'Direct Hiring Executive Contact',
    description:
      'Skip ATS filters and portal queues with direct corporate emails and hiring-manager contacts.',
  },
];

function RoiCard3D({
  card,
  delay = 0,
  skipReveal = false,
}: {
  card: (typeof ROI_CARDS)[number];
  delay?: number;
  skipReveal?: boolean;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });

  const inner = (
    <div
      className="group relative h-full w-full select-none"
      style={{ perspective: '1000px' }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        setTilt({
          rx: (0.5 - py) * 14,
          ry: (px - 0.5) * 14,
          mx: px * 100,
          my: py * 100,
          hovering: true,
        });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false })}
    >
      <div
        className="relative flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.06] p-5 text-left backdrop-blur-md transition-colors duration-300 group-hover:border-[#D6952F]/60 group-hover:bg-white/[0.09] group-hover:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.65)]"
        style={{
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
            tilt.hovering ? 1.025 : 1
          })`,
          transition: tilt.hovering
            ? 'transform 110ms ease-out, border-color 300ms, background-color 300ms, box-shadow 300ms'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms, background-color 300ms, box-shadow 300ms',
        }}
      >
        {/* Cursor-following gold 3D spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
          style={{
            opacity: tilt.hovering ? 1 : 0,
            background: `radial-gradient(260px circle at ${tilt.mx}% ${tilt.my}%, rgba(214, 149, 47, 0.22), transparent 70%)`,
          }}
        />

        <div style={{ transformStyle: 'preserve-3d' }}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6952F]/30 bg-[#D6952F]/15 text-[#F0C27B] shadow-sm transition-transform duration-300 group-hover:scale-110"
              style={{ transform: 'translateZ(30px)' }}
            >
              {card.icon}
            </div>

            <span
              className="inline-flex items-center rounded-full border border-[#D6952F]/35 bg-[#D6952F]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B] opacity-75 transition-all duration-300 group-hover:opacity-100"
              style={{ transform: 'translateZ(24px)' }}
            >
              {card.badge}
            </span>
          </div>

          <h4
            className="mb-1.5 text-base font-bold text-white transition-colors group-hover:text-[#F6D58A]"
            style={{ transform: 'translateZ(20px)' }}
          >
            {card.title}
          </h4>

          <p
            className="text-xs leading-relaxed text-[#C9D3EA]"
            style={{ transform: 'translateZ(12px)' }}
          >
            {card.description}
          </p>
        </div>
      </div>
    </div>
  );

  if (skipReveal) return inner;

  return (
    <ScrollReveal delay={delay} className="h-full">
      {inner}
    </ScrollReveal>
  );
}

export default function LiveFreePreview({
  vaults,
  loading: initialLoading,
  error: initialError,
  onRetry,
}: {
  vaults: Vault[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  const [activeTab, setActiveTab] = useState<PreviewTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [placeQuery, setPlaceQuery] = useState('');
  const [debouncedPlace, setDebouncedPlace] = useState('');
  const [placeDropdownOpen, setPlaceDropdownOpen] = useState(false);
  const [selectedVaultId, setSelectedVaultId] = useState<string>('');
  const [vaultCounts, setVaultCounts] = useState<VaultOpportunityCount[]>([]);
  const [allPublishedTotal, setAllPublishedTotal] = useState<number | null>(null);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [totalMatches, setTotalMatches] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unlockOpportunity, setUnlockOpportunity] = useState<Opportunity | null>(null);

  const requestIdRef = useRef(0);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const placeBoxRef = useRef<HTMLDivElement | null>(null);
  const vaultScrollRef = useRef<HTMLDivElement | null>(null);
  const [vaultCanScroll, setVaultCanScroll] = useState({ left: false, right: false });

  const updateVaultScrollButtons = useCallback(() => {
    const el = vaultScrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth + 2;
    setVaultCanScroll({
      left: hasOverflow && el.scrollLeft > 4,
      right: hasOverflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    updateVaultScrollButtons();
    window.addEventListener('resize', updateVaultScrollButtons);
    return () => window.removeEventListener('resize', updateVaultScrollButtons);
  }, [updateVaultScrollButtons, vaultCounts.length]);

  const scrollVaultStrip = (dir: -1 | 1) => {
    const el = vaultScrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 220, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleClickOutside = (e: globalThis.MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchDropdownOpen(false);
      }
      if (placeBoxRef.current && !placeBoxRef.current.contains(e.target as Node)) {
        setPlaceDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPlace(placeQuery.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [placeQuery]);

  useEffect(() => {
    fetchVaultOpportunityCounts()
      .then((rows) => {
        if (Array.isArray(rows)) {
          setVaultCounts(rows);
        }
      })
      .catch(() => {
        // Non-blocking: falls back gracefully if counts endpoint is unavailable
      });
  }, []);

  const loadOpportunities = useCallback(async (opts: OpportunityQuery) => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);

    try {
      const data: PaginatedResult<Opportunity> = await fetchOpportunities(opts);
      if (reqId !== requestIdRef.current) return;
      setOpportunities(data.items || []);
      const total = data?.meta?.totalItems ?? null;
      setTotalMatches(total);
      if (!opts.search && !opts.vaultId && total !== null) {
        setAllPublishedTotal(total);
      }
    } catch (e: unknown) {
      if (reqId !== requestIdRef.current) return;
      setError(e instanceof Error ? e.message : 'Failed to load opportunities');
      setOpportunities([]);
      setTotalMatches(null);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const combinedSearch = [debouncedSearch, debouncedPlace].filter(Boolean).join(' ');
    loadOpportunities({
      page: 1,
      limit: 18,
      search: combinedSearch || undefined,
      vaultId: selectedVaultId || undefined,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  }, [loadOpportunities, debouncedSearch, debouncedPlace, selectedVaultId]);

  const filteredOpportunities = useMemo(() => {
    if (activeTab === 'london') {
      return opportunities
        .filter((o) => {
          const country = (o.country || '').toLowerCase();
          const loc = (o.location || '').toLowerCase();
          return (
            country.includes('kingdom') ||
            country === 'gb' ||
            country === 'uk' ||
            loc.includes('london')
          );
        })
        .slice(0, 9);
    }

    if (activeTab === 'uae') {
      return opportunities
        .filter((o) => {
          const country = (o.country || '').toLowerCase();
          const loc = (o.location || '').toLowerCase();
          return (
            country.includes('emirates') ||
            country === 'uae' ||
            country === 'ae' ||
            loc.includes('dubai') ||
            loc.includes('abu dhabi')
          );
        })
        .slice(0, 9);
    }

    if (activeTab === 'apac') {
      const apacSet = new Set(['singapore', 'india', 'australia', 'japan', 'hong kong', 'malaysia']);
      return opportunities.filter((o) => apacSet.has((o.country || '').toLowerCase())).slice(0, 9);
    }

    return opportunities.slice(0, 9);
  }, [opportunities, activeTab]);

  const allCountries = useMemo(() => Country.getAllCountries(), []);
  const allStates = useMemo(() => State.getAllStates(), []);
  const allCities = useMemo(() => City.getAllCities(), []);

  const filteredWorldPlaces = useMemo(() => {
    const q = placeQuery.trim().toLowerCase();
    if (!q) return [];

    const results: { label: string; sublabel: string; value: string; icon: string }[] = [];
    const seen = new Set<string>();
    const countryMap = new Map(allCountries.map((c) => [c.isoCode, c]));

    // 1. Live places from loaded opportunities (cities, regions, countries)
    for (const o of opportunities) {
      for (const raw of [o.location, o.country]) {
        const val = (raw || '').trim();
        if (val && val.toLowerCase().includes(q)) {
          const key = val.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            results.push({
              label: val,
              sublabel: 'Active Role Location',
              value: val,
              icon: '📍',
            });
          }
        }
        if (results.length >= 40) break;
      }
      if (results.length >= 40) break;
    }

    // 2. Countries worldwide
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
      if (results.length >= 40) break;
    }

    // 3. States / Regions & Cities worldwide (2+ chars)
    if (q.length >= 2 && results.length < 40) {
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
        if (results.length >= 40) break;
      }
    }

    if (q.length >= 2 && results.length < 40) {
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
        if (results.length >= 40) break;
      }
    }

    return results;
  }, [allCountries, allStates, allCities, opportunities, placeQuery]);

  const searchAllHref = useMemo(() => {
    const params = new URLSearchParams();
    if (selectedVaultId) params.set('vaultId', selectedVaultId);

    const roleText = searchQuery.trim();
    const placeText = placeQuery.trim();
    const matchedCountry = placeText
      ? allCountries.find((c) => c.name.toLowerCase() === placeText.toLowerCase())
      : undefined;

    if (matchedCountry) {
      params.set('country', matchedCountry.name);
      if (roleText) params.set('search', roleText);
    } else {
      const combined = [roleText, placeText].filter(Boolean).join(' ');
      if (combined) params.set('search', combined);
    }

    if (!placeText) {
      if (activeTab === 'london') params.set('country', 'United Kingdom');
      else if (activeTab === 'uae') params.set('country', 'United Arab Emirates');
      else if (activeTab === 'global') params.set('category', 'GLOBAL');
    }

    const qs = params.toString();
    return qs ? `/opportunities?${qs}` : '/opportunities';
  }, [selectedVaultId, searchQuery, placeQuery, activeTab, allCountries]);

  const liveSearchOptions = useMemo(() => {
    const seen = new Set<string>();
    const titles: string[] = [];
    for (const o of opportunities) {
      const t = (o.title || '').trim();
      if (t && !seen.has(t.toLowerCase())) {
        seen.add(t.toLowerCase());
        titles.push(t);
      }
      if (titles.length >= 10) break;
    }
    return titles;
  }, [opportunities]);

  return (
    <section id="preview" className="relative py-12 sm:py-[72px] bg-[#FEFDF9] dark:bg-[#06142A] scroll-mt-20">
      {/* Anchor for backwards compatibility */}
      <div id="free-preview" className="absolute -top-20" aria-hidden="true" />

      <div className="mx-auto max-w-[1240px] px-4 sm:px-5">
        {/* Section Header */}
        <ScrollReveal className="text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6952F]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D6952F]">
              <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
              Live Free Preview
            </span>
          </div>
          <h2 className="mt-2 font-bold tracking-[-0.02em] text-[#061B36] dark:text-[#F2F5FA] text-[clamp(1.7rem,3.4vw,2.5rem)] leading-[1.15] mb-2 font-sans">
            Explore &amp; Search Opportunities
          </h2>
          <p className="text-[#5B6479] dark:text-[#93A3BE] text-[1.05rem] max-w-[660px] mx-auto leading-[1.55]">
            Search live roles by title, location, pay, or experience—click any vault card below to
            filter.
          </p>
        </ScrollReveal>

        {/* Vault Stat Cards — All Opportunities + Vault Breakdown */}
        {vaultCounts.length > 0 && (
          <ScrollReveal delay={70}>
            <div className="relative mt-6 sm:mt-8">
              {vaultCanScroll.left && (
                <button
                  type="button"
                  onClick={() => scrollVaultStrip(-1)}
                  aria-label="Scroll vault cards left"
                  className="sm:hidden absolute left-0 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#D6952F]/50 bg-white/95 text-[#061B36] shadow-md backdrop-blur-sm transition hover:bg-[#D6952F] hover:text-white dark:bg-[#0C1E38]/95 dark:text-[#F0C27B] cursor-pointer"
                >
                  <HiChevronLeft className="h-4 w-4" />
                </button>
              )}
              {vaultCanScroll.right && (
                <button
                  type="button"
                  onClick={() => scrollVaultStrip(1)}
                  aria-label="Scroll vault cards right"
                  className="sm:hidden absolute right-0 top-1/2 -translate-y-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[#D6952F]/50 bg-white/95 text-[#061B36] shadow-md backdrop-blur-sm transition hover:bg-[#D6952F] hover:text-white dark:bg-[#0C1E38]/95 dark:text-[#F0C27B] cursor-pointer"
                >
                  <HiChevronRight className="h-4 w-4" />
                </button>
              )}
              <div
                ref={vaultScrollRef}
                onScroll={updateVaultScrollButtons}
                className="flex sm:grid gap-2.5 sm:gap-3 overflow-x-auto sm:overflow-visible pb-1.5 sm:pb-0 sm:grid-cols-4 lg:grid-cols-7 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
              <button
                type="button"
                onClick={() => setSelectedVaultId('')}
                className={`group relative shrink-0 w-[136px] sm:w-auto overflow-hidden rounded-2xl border bg-white px-3 py-2.5 sm:px-3.5 sm:py-3.5 text-center transition-all duration-200 cursor-pointer dark:bg-[#0C1E38] ${
                  selectedVaultId === ''
                    ? 'border-[#D6952F] ring-2 ring-[#D6952F]/25 shadow-[0_12px_26px_-10px_rgba(214,149,47,0.42)] -translate-y-0.5'
                    : 'border-[#E9E5DC] hover:border-[#D6952F]/60 hover:-translate-y-0.5 hover:shadow-sm dark:border-[#1E3557]'
                }`}
              >
                <div
                  className={`absolute inset-x-0 top-0 h-0.5 transition-opacity ${
                    selectedVaultId === ''
                      ? 'bg-gradient-to-r from-[#061B36] via-[#D6952F] to-[#061B36] opacity-100'
                      : 'bg-[#D6952F]/40 opacity-0 group-hover:opacity-100'
                  }`}
                />
                <div className="flex items-center justify-center gap-1.5">
                  {selectedVaultId === '' && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6952F]" />
                  )}
                  <span className="truncate text-[11px] font-bold text-[#061B36] dark:text-white">
                    All Opportunities
                  </span>
                </div>
                <div className="my-2 h-px bg-[#F0ECE1] dark:bg-white/10" />
                <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#061B36] dark:text-[#F0C27B]">
                  {(
                    allPublishedTotal ??
                    vaultCounts.reduce((sum, item) => sum + item.count, 0)
                  ).toLocaleString()}
                </div>
                <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6479] dark:text-slate-400">
                  TOTAL JOBS
                </div>
              </button>

              {vaultCounts.map((vc) => {
                const isActive = selectedVaultId === vc.vaultId;
                return (
                  <button
                    key={vc.vaultId}
                    type="button"
                    onClick={() =>
                      setSelectedVaultId((prev) => (prev === vc.vaultId ? '' : vc.vaultId))
                    }
                    className={`group relative shrink-0 w-[136px] sm:w-auto overflow-hidden rounded-2xl border bg-white px-3 py-2.5 sm:px-3.5 sm:py-3.5 text-center transition-all duration-200 cursor-pointer dark:bg-[#0C1E38] ${
                      isActive
                        ? 'border-[#D6952F] ring-2 ring-[#D6952F]/25 shadow-[0_12px_26px_-10px_rgba(214,149,47,0.42)] -translate-y-0.5'
                        : 'border-[#E9E5DC] hover:border-[#D6952F]/60 hover:-translate-y-0.5 hover:shadow-sm dark:border-[#1E3557]'
                    }`}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-0.5 transition-opacity ${
                        isActive
                          ? 'bg-gradient-to-r from-[#061B36] via-[#D6952F] to-[#061B36] opacity-100'
                          : 'bg-[#D6952F]/40 opacity-0 group-hover:opacity-100'
                      }`}
                    />
                    <div className="flex items-center justify-center gap-1.5">
                      {isActive && (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6952F]" />
                      )}
                      <span className="truncate text-[11px] font-bold text-[#061B36] dark:text-white">
                        {vc.vaultName}
                      </span>
                    </div>
                    <div className="my-2 h-px bg-[#F0ECE1] dark:bg-white/10" />
                    <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#061B36] dark:text-[#F0C27B]">
                      {vc.count.toLocaleString()}
                    </div>
                    <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#5B6479] dark:text-slate-400">
                      JOBS
                    </div>
                  </button>
                );
              })}
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* Unified Search (Searchbar + Viral Role Select Combobox) & Region Filter Console */}
        <ScrollReveal delay={100} className="relative z-30">
          <div className="mt-4 sm:mt-5 mb-5 sm:mb-7 rounded-2xl border border-[#E9E5DC] bg-white p-3 sm:p-4 shadow-sm dark:border-[#1E3557] dark:bg-[#0C1E38]">
            <div className="flex flex-col gap-2.5 sm:gap-3 sm:flex-row sm:items-center">
              <div ref={searchBoxRef} className="relative flex-1">
                <HiMagnifyingGlass
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8C9AC0]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchDropdownOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchDropdownOpen(false);
                  }}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchDropdownOpen(true);
                  }}
                  placeholder="Search or select a trending role (e.g. CTO, VP Engineering, AI Architect)..."
                  className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] py-2.5 pl-10 pr-16 text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] transition focus:border-[#D6952F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D6952F]/20 dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white dark:focus:bg-[#08172E]"
                />
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setDebouncedSearch('');
                      }}
                      aria-label="Clear search"
                      className="flex h-7 w-7 items-center justify-center rounded-full text-[#8C9AC0] hover:bg-slate-200/70 hover:text-[#061B36] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                    >
                      <HiXMark className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSearchDropdownOpen((prev) => !prev)}
                    aria-label="Toggle trending opportunities list"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#5B6479] hover:bg-slate-200/70 hover:text-[#061B36] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                  >
                    <HiChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        searchDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {searchDropdownOpen && liveSearchOptions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#E9E5DC] bg-white shadow-xl dark:border-[#1E3557] dark:bg-[#0C1E38]">
                    <div className="flex items-center justify-between border-b border-[#F0ECE1] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#9C6424] dark:border-white/10 dark:text-[#F0C27B]">
                      <span className="inline-flex items-center gap-1.5">
                        <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
                        Live Roles in Vaults
                      </span>
                      <span className="text-[10px] font-semibold text-[#8C9AC0] normal-case">
                        Select or type to search
                      </span>
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1.5 grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {liveSearchOptions.filter(
                        (opt) =>
                          !searchQuery.trim() ||
                          opt.toLowerCase().includes(searchQuery.trim().toLowerCase()),
                      ).map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            setSearchQuery(option);
                            setDebouncedSearch(option);
                            setSearchDropdownOpen(false);
                          }}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#061B36] transition hover:bg-[#FAF8F5] hover:text-[#B37517] dark:text-slate-200 dark:hover:bg-[#13294B] dark:hover:text-[#F0C27B] cursor-pointer"
                        >
                          <span className="truncate">{option}</span>
                          <HiArrowRight className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Place Searchbar + World Places Select Combobox */}
              <div ref={placeBoxRef} className="relative sm:w-72 md:w-80">
                <HiMapPin
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D6952F]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={placeQuery}
                  onFocus={() => {
                    if (placeQuery.trim().length > 0) setPlaceDropdownOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setPlaceDropdownOpen(false);
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPlaceQuery(val);
                    setPlaceDropdownOpen(val.trim().length > 0);
                  }}
                  placeholder="Place (country, state, city)..."
                  className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] py-2.5 pl-10 pr-10 text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] transition focus:border-[#D6952F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D6952F]/20 dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white dark:focus:bg-[#08172E]"
                />
                {placeQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setPlaceQuery('');
                      setDebouncedPlace('');
                      setPlaceDropdownOpen(false);
                    }}
                    aria-label="Clear place filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-[#8C9AC0] hover:bg-slate-200/70 hover:text-[#061B36] dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                  >
                    <HiXMark className="h-4 w-4" />
                  </button>
                )}

                {placeDropdownOpen && placeQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-[#E9E5DC] bg-white shadow-xl dark:border-[#1E3557] dark:bg-[#0C1E38]">
                    <div className="flex items-center justify-between border-b border-[#F0ECE1] px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-[#9C6424] dark:border-white/10 dark:text-[#F0C27B]">
                      <span className="inline-flex items-center gap-1.5">
                        <HiGlobeAlt className="h-3.5 w-3.5 text-[#D6952F]" />
                        All World Places
                      </span>
                      <span className="text-[10px] font-semibold text-[#8C9AC0] normal-case">
                        {allCountries.length} countries
                      </span>
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
                      {filteredWorldPlaces.length === 0 ? (
                        <div className="px-3 py-3 text-center text-xs text-[#8C9AC0]">
                          No matching places found.
                        </div>
                      ) : (
                        filteredWorldPlaces.map((place) => (
                          <button
                            key={`${place.label}-${place.sublabel}`}
                            type="button"
                            onClick={() => {
                              setPlaceQuery(place.value);
                              setDebouncedPlace(place.value);
                              setPlaceDropdownOpen(false);
                            }}
                            className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#061B36] transition hover:bg-[#FAF8F5] hover:text-[#B37517] dark:text-slate-200 dark:hover:bg-[#13294B] dark:hover:text-[#F0C27B] cursor-pointer"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span className="text-sm leading-none shrink-0">{place.icon}</span>
                              <span className="truncate">{place.label}</span>
                            </span>
                            <span className="shrink-0 text-[10px] font-medium text-[#8C9AC0]">
                              {place.sublabel}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {(debouncedSearch || debouncedPlace || selectedVaultId || activeTab !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setDebouncedSearch('');
                    setPlaceQuery('');
                    setDebouncedPlace('');
                    setSelectedVaultId('');
                    setActiveTab('all');
                  }}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D6952F]/40 bg-[#D6952F]/10 px-3.5 py-2.5 text-xs font-bold text-[#9C6424] transition hover:bg-[#D6952F]/20 dark:text-[#F0C27B] cursor-pointer"
                >
                  <HiXMark className="h-3.5 w-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>

            {/* Single Unified Region / Corridor Bar */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE1] pt-3 dark:border-white/10">
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto sm:overflow-visible w-full sm:w-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <span className="mr-1 shrink-0 text-[11px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                  Corridor:
                </span>
                {TABS.map((t) => {
                  const isSelected = activeTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setActiveTab(t.key)}
                      className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#061B36] text-white shadow-xs dark:bg-[#D6952F] dark:text-[#061B36]'
                          : 'border border-[#E9E5DC] bg-[#FAF8F5] text-[#4A5568] hover:border-[#D6952F]/60 hover:text-[#061B36] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {t.icon && (
                        <span
                          className={
                            isSelected ? 'text-[#E3B968] dark:text-[#061B36]' : 'text-[#D6952F]'
                          }
                        >
                          {t.icon}
                        </span>
                      )}
                      <span>{t.label}</span>
                      {t.badge && (
                        <span
                          className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                            isSelected
                              ? 'bg-[#D6952F] text-[#061B36] dark:bg-[#061B36] dark:text-[#E3B968]'
                              : 'bg-[#D6952F]/15 text-[#9C6424] dark:text-[#F0C27B]'
                          }`}
                        >
                          {t.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {totalMatches !== null && !loading && (
                <span className="text-xs font-medium text-[#5B6479] dark:text-slate-400">
                  Showing{' '}
                  <strong className="text-[#061B36] dark:text-white">
                    {filteredOpportunities.length}
                  </strong>{' '}
                  of{' '}
                  <strong className="text-[#061B36] dark:text-white">
                    {totalMatches.toLocaleString()}
                  </strong>{' '}
                  roles
                </span>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Priority Corridor Spotlight Callouts */}
        {activeTab === 'london' && (
          <div className="mb-6 rounded-2xl border border-[#D6952F]/30 bg-gradient-to-r from-[#D6952F]/10 via-surface to-surface p-4 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-4 shadow-sm dark:bg-surface-elevated">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B] ring-1 ring-[#D6952F]/30">
                <HiMapPin className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-content">London &amp; UK Executive Mandates</h4>
                <p className="text-xs text-content-muted">
                  Displaying approximately 10 verified opportunities across Canary Wharf, Mayfair, City of London, and Shoreditch.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#061B36] text-[#E3B968] dark:bg-[#D6952F] dark:text-[#061B36] px-3.5 py-1 text-xs font-bold shrink-0 shadow-sm">
              10 Active London Roles
            </span>
          </div>
        )}

        {activeTab === 'uae' && (
          <div className="mb-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-surface to-surface p-4 text-center sm:text-left sm:flex sm:items-center sm:justify-between gap-4 shadow-sm dark:bg-surface-elevated">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/30">
                <HiBuildingOffice2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h4 className="text-sm font-bold text-content">UAE &amp; GCC Leadership Corridors</h4>
                <p className="text-xs text-content-muted">
                  Direct executive opportunities across Dubai DIFC, Abu Dhabi ADGM, and regional hubs with tax-free compensation.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3.5 py-1 text-xs font-bold shrink-0 shadow-sm">
              Tax-Free GCC Corridors
            </span>
          </div>
        )}

        {/* Content State: Loading, Error, or Unique Cards Grid */}
        {loading || initialLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-[20px]" />
            ))}
          </div>
        ) : error || initialError ? (
          <div className="py-8">
            <ErrorState
              message={error || initialError}
              onRetry={() => {
                onRetry();
                loadOpportunities({ page: 1, limit: 30, sortBy: 'createdAt', sortOrder: 'desc' });
              }}
            />
          </div>
        ) : filteredOpportunities.length === 0 ? (
          <div className="text-center py-12 text-[#5B6479] dark:text-[#93A3BE] text-[0.95rem] bg-white dark:bg-[#0C1E38] border border-[#E9E5DC] dark:border-[#1E3557] rounded-[20px] p-8">
            No live opportunities match this category right now.
          </div>
        ) : (
          /* Unique Executive 3D Cards Grid */
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {filteredOpportunities.map((o, idx) => (
              <PreviewOpportunityCard3D
                key={o.id}
                o={o}
                idx={idx}
                onUnlock={setUnlockOpportunity}
              />
            ))}
          </div>
        )}


        {/* Search All Opportunities CTA */}
        <div className="text-center mt-[36px]">
          <Link
            href={searchAllHref}
            className="inline-flex items-center justify-center gap-2 rounded-xl py-3 px-8 font-bold text-sm bg-[#061B36] hover:bg-[#10243E] text-white hover:shadow-[0_8px_24px_-6px_rgba(6,27,54,0.45)] transition-all cursor-pointer no-underline border border-[#D6952F]/40"
          >
            Search All Opportunities <HiArrowRight className="h-4 w-4 text-[#D6952F]" />
          </Link>
        </div>
        {/* Value-for-Money (ROI) Presentation Card */}
        <ScrollReveal direction="up" delay={80}>
        <div className="mt-14 rounded-3xl border border-[#D6952F]/30 bg-gradient-to-br from-[#061B36] via-[#0A2244] to-[#041226] text-white p-6 sm:p-10 shadow-xl relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#D6952F]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 -bottom-20 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl"
          />

          <div className="relative z-10 text-center max-w-2xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase bg-[#D6952F]/20 text-[#F0C27B] border border-[#D6952F]/35 mb-3">
              ✦ International Value Proposition
            </span>
            <h3 className="font-serif-heading text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Why Executives Choose Gravitas Edge Over Traditional Recruiters
            </h3>
            <p className="mt-2 text-sm text-[#C9D3EA]">
              Direct pathways to hiring managers across London, UAE, and global markets — zero agency
              commissions.
            </p>
          </div>

          <MobileInfiniteCarousel
            items={ROI_CARDS}
            getKey={(card) => card.title}
            durationSeconds={20}
            className="relative z-10 md:hidden -mx-6 sm:-mx-10"
            itemClassName="w-[286px] shrink-0 pr-4 flex"
            edgeFadeClassName="from-[#061B36]"
            ariaLabel="Executive value proposition highlights"
            renderItem={(card) => <RoiCard3D card={card} skipReveal />}
          />

          <div className="relative z-10 hidden md:grid md:grid-cols-3 gap-5">
            {ROI_CARDS.map((card, idx) => (
              <RoiCard3D key={card.title} card={card} delay={idx * 90} />
            ))}
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/plans"
              className="inline-flex items-center gap-2 rounded-xl py-2.5 px-6 font-bold text-sm bg-gradient-to-r from-[#D6952F] to-[#C08124] hover:from-[#E0A23D] hover:to-[#CF8F30] text-[#061B36] shadow-md transition-all no-underline"
            >
              <span>Explore Vault Plans</span>
              <span>→</span>
            </Link>
          </div>
        </div>
        </ScrollReveal>
      </div>

      {/* Unlock Role Modal */}
      {unlockOpportunity && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061B36]/65 backdrop-blur-sm"
          onClick={() => setUnlockOpportunity(null)}
        >
          <div
            className="relative w-full max-w-[520px] rounded-[24px] bg-white dark:bg-[#0C1E38] p-6 shadow-2xl border border-[#E9E5DC] dark:border-[#1E3557]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setUnlockOpportunity(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-[#5B6479] hover:text-[#061B36] dark:text-[#93A3BE] dark:hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <HiXMark className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D6952F]/15 px-2.5 py-0.5 text-xs font-bold text-[#D6952F]">
                <HiLockOpen className="h-3.5 w-3.5" /> Role Unlock
              </span>
            </div>

            <h3 className="font-sans font-bold text-[1.25rem] text-[#061B36] dark:text-[#F2F5FA] leading-[1.2] pr-6">
              {unlockOpportunity.title}
            </h3>

            <p className="text-[0.88rem] text-[#5B6479] dark:text-[#93A3BE] mt-2 mb-4 flex items-center flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-content">
                <HiMapPin className="h-3.5 w-3.5 text-[#D6952F]" />
                {unlockOpportunity.location || unlockOpportunity.country || 'Global'}
              </span>
              <span>·</span>
              <span className="font-semibold text-content">{formatExp(unlockOpportunity)}</span>
              {unlockOpportunity.industry && (
                <>
                  <span>·</span>
                  <span>{unlockOpportunity.industry}</span>
                </>
              )}
            </p>

            <p className="text-[0.92rem] text-[#1A2236] dark:text-[#DCE5F2] font-semibold mb-3">
              The{' '}
              {unlockOpportunity.applicationContact || unlockOpportunity.applicationUrl
                ? 'direct hiring manager contact'
                : 'exclusive application pathway'}{' '}
              for this role is available in:
            </p>

            <div className="space-y-2.5 mb-5">
              {(unlockOpportunity.vaults && unlockOpportunity.vaults.length > 0
                ? unlockOpportunity.vaults
                : vaults.slice(0, 3)
              ).map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-[14px] border border-[#E9E5DC] dark:border-[#1E3557] bg-[#FEFDF9] dark:bg-[#10243E] transition hover:border-[#D6952F]"
                >
                  <div className="min-w-0 flex-1">
                    <b className="block text-sm text-[#061B36] dark:text-[#F2F5FA] truncate">
                      {v.name}
                    </b>
                    <span className="text-xs text-[#5B6479] dark:text-[#93A3BE] block truncate mt-0.5">
                      {v.type === 'both' || v.type === 'premier'
                        ? 'Multi-Region + Global Corridors'
                        : v.type === 'india'
                          ? 'Asia-Pacific Leadership Hubs'
                          : 'Global Talent Markets'}
                    </span>
                  </div>
                  <Link
                    href={`/opportunities/${unlockOpportunity.id}`}
                    className="inline-flex items-center justify-center rounded-xl py-2 px-4 text-xs font-bold bg-[#061B36] hover:bg-[#10243E] text-white transition-colors no-underline shrink-0 shadow-sm"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#5B6479] dark:text-[#93A3BE] leading-relaxed">
              Unlock the verified hiring contact or application link by accessing any of the relevant vaults above.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
