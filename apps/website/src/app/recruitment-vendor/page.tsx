'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Badge,
  ErrorState,
  GridIcon,
  ListIcon,
  LockIcon,
  Pagination,
  Skeleton,
  useToast,
} from '@/components/ui';
import {
  BarsIcon,
  BriefcaseIcon,
  IdIcon,
  LayersIcon,
  PinIcon,
  SearchIcon,
} from '@/components/cards';
import Eyebrow from '@/components/marketing/Eyebrow';
import FaqSection from '@/components/marketing/FaqSection';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import MobileInfiniteCarousel from '@/components/marketing/MobileInfiniteCarousel';
import {
  PRIMARY_PILL_ARROW_CLASS,
  PRIMARY_PILL_CTA_CLASS,
  PRIMARY_PILL_CTA_COMPACT_CLASS,
  SectionCtaFrame,
} from '@/components/marketing/SectionCta';
import VendorHeroCarousel from '@/components/marketing/VendorHeroCarousel';
import DottedGoldGlobe from '@/components/marketing/DottedGoldGlobe';
import {
  VendorServicesSection,
  VendorProcessSection,
  VendorComparisonSection,
  VendorEnquirySection,
} from '@/components/marketing/VendorSections';
import { formatDate } from '@/lib/format';
import CurrencyExchangeBar from '@/components/currency/CurrencyExchangeBar';
import { useCurrency } from '@/components/currency/CurrencyProvider';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/lib/auth';
import { fetchRvaOverview, fetchRvaOpportunities, purchaseRvaPlan } from '@/lib/services';
import { RvaOpportunity, RvaOverview, RvaPlan } from '@/lib/types';

const PREVIEW_LIMIT = 6;
const VIEW_KEY = 'rva-preview-view';

/** Category blurb keyed by the canonical RVA category value (labels come from the API). */
const CATEGORY_BLURBS: Record<string, string> = {
  VENDOR_ENABLEMENT: 'Vendor registration and corporate empanelment drives.',
  RFP_EOI_RFQ: 'Corporate RFPs, EOIs, and staffing tenders.',
  STAFFING_RPO: 'Staffing, RPO, and contingent workforce requirements.',
  EXECUTIVE_SEARCH: 'Executive search, leadership, and CXO roles.',
  OTHER: 'Additional recruitment and talent partnerships.',
};

/** Primary categories shown in the "key areas" grid (OTHER is excluded by design). */
const PRIMARY_CATEGORIES = ['VENDOR_ENABLEMENT', 'RFP_EOI_RFQ', 'STAFFING_RPO', 'EXECUTIVE_SEARCH'];

/** The navy feature strip beneath the hero. */
const HERO_FEATURES: { label: string; paths: string[] }[] = [
  {
    label: 'Direct Opportunities',
    paths: [
      'M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-1.309 0-2.584-.104-3.827-.304a2.18 2.18 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z',
    ],
  },
  {
    label: 'Verified Companies',
    paths: [
      'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
    ],
  },
  {
    label: 'Global Corporates',
    paths: [
      'M12 3.75a8.25 8.25 0 100 16.5 8.25 8.25 0 000-16.5Z',
      'M3.75 12h16.5M12 3.75c2.4 2.3 3.6 5 3.6 8.25s-1.2 5.95-3.6 8.25c-2.4-2.3-3.6-5-3.6-8.25s1.2-5.95 3.6-8.25Z',
    ],
  },
  {
    label: 'Regularly Updated',
    paths: ['M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4'],
  },
];

function scrollToId(id: string) {
  if (typeof window === 'undefined') return;
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function ArrowRight({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}

function CategoryIcon({ value, className = 'h-6 w-6' }: { value: string; className?: string }) {
  const common = {
    className,
    fill: 'none',
    viewBox: '0 0 24 24',
    strokeWidth: 1.7,
    stroke: 'currentColor',
    'aria-hidden': true,
  } as const;
  switch (value) {
    case 'RFP_EOI_RFQ':
      return (
        <svg {...common}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 9v6m-3-3h6M8.25 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
          />
        </svg>
      );
    case 'STAFFING_RPO':
      return (
        <svg {...common}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
          />
        </svg>
      );
    case 'EXECUTIVE_SEARCH':
      return (
        <svg {...common}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602c-.38-.325-.178-.948.32-.988l5.519-.442a.563.563 0 00.475-.345L11.48 3.5z"
          />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-1.309 0-2.584-.104-3.827-.304a2.18 2.18 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z"
          />
        </svg>
      );
  }
}

export default function RecruitmentVendorPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { resolvePlanPrice } = useCurrency();
  const [overview, setOverview] = useState<RvaOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buyingPlanId, setBuyingPlanId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('list');
  const [opportunities, setOpportunities] = useState<RvaOpportunity[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingPage, setLoadingPage] = useState(false);

  const loadOverview = useCallback(() => {
    setLoading(true);
    setError('');
    fetchRvaOverview(PREVIEW_LIMIT)
      .then(setOverview)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const goToPage = useCallback(
    async (newPage: number) => {
      if (newPage < 1 || newPage > totalPages || loadingPage) return;
      setLoadingPage(true);
      try {
        const res = await fetchRvaOpportunities({
          page: newPage,
          limit: PREVIEW_LIMIT,
          search: searchQuery || undefined,
          category: selectedCategory || undefined,
        });
        setOpportunities(res.items);
        setTotalPages(res.meta.totalPages);
        setPage(newPage);
      } catch (e) {
        showToast(getErrorMessage(e), 'error');
      } finally {
        setLoadingPage(false);
      }
    },
    [totalPages, loadingPage, searchQuery, selectedCategory, showToast],
  );

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  // Initialize opportunities from overview preview
  useEffect(() => {
    if (overview?.previewOpportunities) {
      setOpportunities(overview.previewOpportunities);
      setTotalPages(overview.previewMeta.totalPages);
      setPage(1);
    }
  }, [overview]);

  // Refetch opportunities when search query or selectedCategory changes
  useEffect(() => {
    if (searchQuery !== undefined) {
      setLoadingPage(true);
      fetchRvaOpportunities({
        page: 1,
        limit: PREVIEW_LIMIT,
        search: searchQuery || undefined,
        category: selectedCategory || undefined,
      })
        .then((res) => {
          setOpportunities(res.items);
          setTotalPages(res.meta.totalPages);
          setPage(1);
        })
        .catch((e) => showToast(getErrorMessage(e), 'error'))
        .finally(() => setLoadingPage(false));
    }
  }, [searchQuery, selectedCategory, showToast]);

  // Restore the user's preferred layout (defaulting to list on small screens).
  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(VIEW_KEY);
      if (stored === 'list' || stored === 'grid') setView(stored);
      else if (window.innerWidth < 768) setView('list');
    } catch {
      // Ignore storage failures.
    }
  }, []);

  const handleViewChange = (v: 'grid' | 'list') => {
    setView(v);
    try {
      window.sessionStorage.setItem(VIEW_KEY, v);
    } catch {
      // Ignore storage failures.
    }
  };

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();
    setPage(1);
    setSearchQuery(searchInput);
  };

  const clearSearch = () => {
    setSearchInput('');
    setSearchQuery('');
    setPage(1);
  };

  const handleCategoryClick = (categoryValue: string) => {
    if (selectedCategory === categoryValue) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(categoryValue);
      scrollToId('free-preview');
    }
    setPage(1);
  };

  const handleChoosePlan = async (plan: RvaPlan) => {
    if (!user) {
      router.push('/register');
      return;
    }
    if (buyingPlanId) return;
    setBuyingPlanId(plan.id);
    try {
      const resolved = resolvePlanPrice(plan);
      const started = await purchaseRvaPlan(plan.id, undefined, false, resolved.currency);
      router.push(`/recruitment-vendor/checkout/${started.paymentId}`);
    } catch (e) {
      setBuyingPlanId(null);
      showToast(getErrorMessage(e), 'error');
    }
  };

  const categories = (overview?.categories ?? []).filter((c) =>
    PRIMARY_CATEGORIES.includes(c.value),
  );
  const plans = overview?.plans ?? [];
  const faqs = overview?.faqs ?? [];
  const publishedCount = overview?.publishedOpportunityCount ?? 0;
  const hasSearch = searchQuery.trim().length > 0;
  const hasActiveFilter = hasSearch || selectedCategory !== null;

  const filteredOpportunities = useMemo(() => {
    let list = opportunities;
    if (selectedCategory) {
      list = list.filter((o) => o.category === selectedCategory);
    }
    const terms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return list;
    return list.filter((o) => {
      const haystack = [
        o.title,
        o.role,
        o.company,
        o.organization,
        o.location,
        o.geography,
        o.country,
        o.categoryLabel,
        o.sector,
        o.experienceText,
        o.jobId,
        o.referenceId,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }, [opportunities, searchQuery, selectedCategory]);

  return (
    <div className="overflow-x-clip">
      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 1. HERO CAROUSEL                                                */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <VendorHeroCarousel
        publishedCount={publishedCount}
        loading={loading}
        scrollToId={scrollToId}
      />

      {/* Bottom feature strip — mobile continuous circular carousel + desktop 4-column grid */}
      <div className="relative z-10 border-t border-[#C8943E]/20 bg-[#061B36]">
        <MobileInfiniteCarousel
          items={HERO_FEATURES}
          getKey={(f) => f.label}
          durationSeconds={14}
          className="sm:hidden py-3.5"
          itemClassName="shrink-0 flex items-stretch"
          edgeFadeClassName="from-[#061B36]"
          ariaLabel="Recruitment vendor platform highlights"
          renderItem={(feature) => (
            <div className="flex items-center gap-2.5 border-r border-white/10 px-6 py-0.5 text-left">
              <svg
                className="h-5 w-5 shrink-0 text-[#C8943E]"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.7}
                stroke="currentColor"
                aria-hidden="true"
              >
                {feature.paths.map((d) => (
                  <path key={d} strokeLinecap="round" strokeLinejoin="round" d={d} />
                ))}
              </svg>
              <span className="whitespace-nowrap text-xs font-medium leading-tight text-white/90">
                {feature.label}
              </span>
            </div>
          )}
        />

        <div className="mx-auto hidden w-full max-w-[1320px] sm:grid sm:grid-cols-4 divide-x divide-white/10 px-6 py-5 lg:px-8">
          {HERO_FEATURES.map((feature, idx) => (
            <ScrollReveal
              key={feature.label}
              delay={idx * 80}
              className="flex flex-col items-center gap-2 px-1.5 text-center"
            >
              <svg
                className="h-6 w-6 text-[#C8943E]"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.7}
                stroke="currentColor"
                aria-hidden="true"
              >
                {feature.paths.map((d) => (
                  <path key={d} strokeLinecap="round" strokeLinejoin="round" d={d} />
                ))}
              </svg>
              <span className="text-sm font-medium leading-tight text-white/90">
                {feature.label}
              </span>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 2. DEDICATED VENDOR SERVICES & INTRODUCTION                     */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <VendorServicesSection />

      {error && (
        <section className="border-t border-line bg-surface-muted">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
            <div className="rounded-2xl border border-line bg-surface dark:bg-surface-elevated">
              <ErrorState message={error} onRetry={loadOverview} />
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 2. CATEGORIES — KEY FOCUS AREAS RADIAL HUB                      */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {!error && (
        <section
          id="categories"
          className="relative overflow-hidden border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-10 sm:py-12 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]"
        >
          {/* Bottom Skyline Backdrop (Vendor-exclusive Mumbai Sea Link Skyline Watermark) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 overflow-hidden"
            style={{
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.88) 25%, transparent 100%)',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,0.88) 25%, transparent 100%)',
            }}
          >
            <img
              src="/images/recruiter_city_india.jpg"
              alt=""
              loading="lazy"
              className="h-full w-full object-cover object-bottom opacity-[0.22] grayscale contrast-125 dark:opacity-[0.14]"
            />
          </div>

          <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-6">
            <ScrollReveal className="mx-auto mb-8 sm:mb-10 max-w-2xl text-center">
              <Eyebrow align="center" className="mb-3">
                WHAT YOU&apos;LL FIND
              </Eyebrow>
              <h2 className="mt-2 font-serif-heading text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B36] sm:text-[2.75rem] dark:text-white">
                Opportunities Across{' '}
                <span className="text-[#B8893A] dark:text-[#F0C27B]">Key Areas</span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
                Organized by the recruitment partnerships companies are actively seeking.
              </p>
              <div
                aria-hidden="true"
                className="mx-auto mt-3.5 h-[2px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#C8943E] to-transparent"
              />
            </ScrollReveal>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-28 rounded-[22px]" />
                ))}
              </div>
            ) : (
              (() => {
                const splitMid = Math.ceil(categories.length / 2);
                const leftCats = categories.slice(0, splitMid);
                const rightCats = categories.slice(splitMid);

                const renderKeyAreaCard = (category: (typeof categories)[number], idx: number) => {
                  const isSelected = selectedCategory === category.value;
                  return (
                    <ScrollReveal key={category.value} delay={idx * 80}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => handleCategoryClick(category.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleCategoryClick(category.value);
                          }
                        }}
                        className={`group relative flex items-center gap-4 rounded-[22px] border bg-white px-5 py-4 text-left transition-all duration-300 cursor-pointer select-none overflow-hidden dark:bg-[#0C1E38] ${
                          isSelected
                            ? 'border-[#C8943E] ring-2 ring-[#D6952F]/45 shadow-[0_18px_38px_-14px_rgba(200,148,62,0.42)] -translate-y-0.5'
                            : 'border-[#D9C7A3] shadow-[0_14px_32px_-18px_rgba(6,27,54,0.18)] hover:-translate-y-0.5 hover:border-[#C8943E] hover:shadow-[0_20px_40px_-16px_rgba(200,148,62,0.28)] dark:border-[#243E63]'
                        }`}
                      >
                        {/* Warm Metallic Gold Side Edge Trim Accents */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-2.5 left-0 w-[3px] rounded-full bg-gradient-to-b from-[#DFAA3E] via-[#F0C27B] to-[#B88424]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-2.5 right-0 w-[3px] rounded-full bg-gradient-to-b from-[#DFAA3E] via-[#F0C27B] to-[#B88424]"
                        />

                        {/* Left Navy Square Icon Badge */}
                        <span
                          className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-105 ${
                            isSelected
                              ? 'bg-[#D6952F] text-[#061B36] shadow-md'
                              : 'bg-gradient-to-b from-[#0B2545] to-[#041226] text-[#E6B24C] ring-1 ring-inset ring-[#C8943E]/35'
                          }`}
                        >
                          <CategoryIcon value={category.value} className="h-6 w-6" />
                        </span>

                        {/* Middle Copy */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif-heading text-[1.08rem] font-bold leading-snug text-[#061B36] transition-colors group-hover:text-[#9A6719] dark:text-white dark:group-hover:text-[#F0C27B]">
                              {category.label}
                            </h3>
                            <span className="rounded-full bg-[#FAF2DF] px-2 py-0.5 text-[10px] font-bold text-[#8A621C] dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                              {category.count}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#475569] dark:text-[#AEB9D6]">
                            {CATEGORY_BLURBS[category.value] ??
                              'Recruitment partnership opportunities.'}
                          </p>
                        </div>

                        {/* Right Circular Gold Arrow Indicator */}
                        <span
                          aria-hidden="true"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all duration-200 ${
                            isSelected
                              ? 'border-[#D6952F] bg-[#D6952F] text-[#061B36]'
                              : 'border-[#D9C7A3] bg-[#FCF9F1] text-[#9A6719] group-hover:border-[#C8943E] group-hover:translate-x-0.5 dark:border-[#C8943E]/40 dark:bg-[#08172E] dark:text-[#F0C27B]'
                          }`}
                        >
                          {isSelected ? '✕' : '→'}
                        </span>
                      </div>
                    </ScrollReveal>
                  );
                };

                return (
                  <>
                    {/* Mobile & Tablet 2-Column Horizontal Cards Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
                      {categories.map((category, idx) => renderKeyAreaCard(category, idx))}
                    </div>

                    {/* Desktop Radial Center-Globe Hub Composition */}
                    <div className="relative hidden lg:grid lg:grid-cols-12 lg:items-center lg:gap-4">
                      {/* Left 2 Cards */}
                      <div className="relative z-10 lg:col-span-4 space-y-5">
                        {leftCats.map((category, idx) => renderKeyAreaCard(category, idx))}
                      </div>

                      {/* Center Dotted Globe Crest with Connector Threads */}
                      <div className="relative flex items-center justify-center lg:col-span-4 py-4">
                        {/* Delicate Gold Curved Hub Connectors */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 420 260"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d="M0,74 C55,74 75,110 112,118"
                            fill="none"
                            stroke="#C8943E"
                            strokeWidth="1.2"
                            strokeOpacity="0.65"
                          />
                          <path
                            d="M0,186 C55,186 75,150 112,142"
                            fill="none"
                            stroke="#C8943E"
                            strokeWidth="1.2"
                            strokeOpacity="0.65"
                          />
                          <path
                            d="M420,74 C365,74 345,110 308,118"
                            fill="none"
                            stroke="#C8943E"
                            strokeWidth="1.2"
                            strokeOpacity="0.65"
                          />
                          <path
                            d="M420,186 C365,186 345,150 308,142"
                            fill="none"
                            stroke="#C8943E"
                            strokeWidth="1.2"
                            strokeOpacity="0.65"
                          />
                          <circle cx="112" cy="118" r="3.5" fill="#D6952F" />
                          <circle cx="112" cy="142" r="3.5" fill="#D6952F" />
                          <circle cx="308" cy="118" r="3.5" fill="#D6952F" />
                          <circle cx="308" cy="142" r="3.5" fill="#D6952F" />
                        </svg>

                        {/* Concentric Thin Halo Rings */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute h-[286px] w-[286px] rounded-full border border-[#D9C7A3]/55 dark:border-[#C8943E]/20"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute h-[256px] w-[256px] rounded-full border border-[#C8943E]/35"
                        />

                        {/* 3D Dotted Champagne-Gold Sphere Globe Medallion */}
                        <div className="relative flex h-[234px] w-[234px] flex-col items-center justify-center rounded-full p-6 text-center shadow-[0_22px_50px_-14px_rgba(200,148,62,0.42)]">
                          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
                            <DottedGoldGlobe />
                          </div>

                          <div className="relative z-10">
                            <p className="font-serif-heading text-[1.24rem] font-bold leading-[1.2] text-[#061B36] dark:text-white">
                              Global
                              <span className="block">Opportunities.</span>
                              <span className="block text-[#9A6719] dark:text-[#F0C27B]">
                                Greater Growth.
                              </span>
                            </p>
                            <div
                              aria-hidden="true"
                              className="mx-auto mt-2.5 h-[2px] w-10 rounded-full bg-[#C8943E]/85"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right 2 Cards */}
                      <div className="relative z-10 lg:col-span-4 space-y-5">
                        {rightCats.map((category, idx) =>
                          renderKeyAreaCard(category, idx + leftCats.length),
                        )}
                      </div>
                    </div>
                  </>
                );
              })()
            )}

            {/* Bottom Centered Dark-Navy Gold-Trimmed Pill CTA */}
            <SectionCtaFrame className="mt-8 sm:mt-10">
              <button
                type="button"
                onClick={() => scrollToId('free-preview')}
                className={PRIMARY_PILL_CTA_CLASS}
              >
                <span>Explore All Opportunities</span>
                <ArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
              </button>
            </SectionCtaFrame>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 3. RECENT OPPORTUNITIES (FREE PREVIEW)                          */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {!error && (
        <section
          id="free-preview"
          className="section-glow-navy relative border-t border-line bg-surface scroll-mt-20"
        >
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
            <ScrollReveal className="mb-6 max-w-2xl">
              <Eyebrow align="left" className="mb-3">
                SEE BEFORE YOU SUBSCRIBE
              </Eyebrow>
              <h2 className="mt-2 font-serif-heading text-2xl font-bold tracking-tight text-content sm:text-3xl">
                Explore Recent Opportunities
              </h2>
              <p className="mt-2 text-sm text-content-muted sm:text-base">
                Preview live opportunities — commercial and contact details unlock when you
                subscribe.
              </p>
            </ScrollReveal>

            {/* Selected category filter pill bar */}
            {selectedCategory && (
              <div className="mb-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#D6952F]/40 bg-[#D6952F]/10 px-4 py-3 text-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D6952F]">
                  Active Filter:
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface px-3 py-1 text-xs font-bold text-content shadow-sm border border-line">
                  <span>
                    {categories.find((c) => c.value === selectedCategory)?.label ||
                      selectedCategory}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    className="ml-1 text-content-muted hover:text-red-500 font-bold transition-colors"
                    title="Remove filter"
                  >
                    ✕
                  </button>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 hover:underline sm:ml-auto"
                >
                  Show All Categories (Reset Filter)
                </button>
              </div>
            )}

            {/* Search + layout toggle */}
            {!loading && (opportunities.length > 0 || hasActiveFilter) && (
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="w-full max-w-2xl md:max-w-3xl">
                  <form onSubmit={handleSearch}>
                    <div className="flex flex-col gap-2">
                      <div className="relative flex-1">
                        <SearchIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-content-muted/50" />
                        <input
                          id="rva-preview-search"
                          type="text"
                          placeholder="Search by role, company, location, salary, experience..."
                          value={searchInput}
                          onChange={(e) => setSearchInput(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                          className="w-full rounded-xl border border-line bg-surface px-5 py-3.5 pl-12 pr-10 text-base text-content placeholder:text-hint shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:bg-surface-elevated"
                          aria-label="Search recruitment vendor opportunities by keywords"
                        />
                        {searchInput && (
                          <button
                            type="button"
                            onClick={clearSearch}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-content-muted transition-colors hover:bg-surface-muted hover:text-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 dark:hover:bg-surface"
                            aria-label="Clear search"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={2}
                              stroke="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                      <p className="text-center text-xs text-content-muted">
                        Search by keyword, type, company, sector, location, or Job ID
                      </p>
                      <button
                        type="submit"
                        className={`mx-auto ${PRIMARY_PILL_CTA_CLASS}`}
                        disabled={loadingPage}
                      >
                        <SearchIcon className={PRIMARY_PILL_ARROW_CLASS} />
                        <span>Search Opportunities</span>
                      </button>
                    </div>
                  </form>
                </div>
                <div
                  className="inline-flex shrink-0 items-center gap-0.5 self-start rounded-xl border border-line bg-surface p-0.5 shadow-sm dark:bg-surface-elevated sm:self-auto"
                  role="group"
                  aria-label="Choose view layout"
                >
                  <button
                    type="button"
                    onClick={() => handleViewChange('grid')}
                    aria-pressed={view === 'grid'}
                    aria-label="Grid view"
                    title="Grid view"
                    className={`inline-flex h-9 w-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                      view === 'grid'
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'text-content-muted hover:bg-surface-muted hover:text-content'
                    }`}
                  >
                    <GridIcon className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleViewChange('list')}
                    aria-pressed={view === 'list'}
                    aria-label="List view"
                    title="List view"
                    className={`inline-flex h-9 w-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                      view === 'list'
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'text-content-muted hover:bg-surface-muted hover:text-content'
                    }`}
                  >
                    <ListIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-56" />
                ))}
              </div>
            ) : hasActiveFilter && filteredOpportunities.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface-muted px-6 py-10 text-center">
                <p className="text-sm text-content-muted">
                  No opportunities match your filter.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearSearch();
                      setSelectedCategory(null);
                    }}
                    className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 underline"
                  >
                    Reset all filters
                  </button>
                </p>
              </div>
            ) : opportunities.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface-muted px-6 py-10 text-center">
                <p className="text-sm text-content-muted">
                  New opportunities will appear here as they are published.
                </p>
              </div>
            ) : view === 'grid' ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredOpportunities.map((o, idx) => (
                  <ScrollReveal key={o.id} delay={(idx % 3) * 80} className="h-full">
                    <PreviewCard opportunity={o} onUnlock={() => scrollToId('plans')} />
                  </ScrollReveal>
                ))}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredOpportunities.map((o, idx) => (
                  <ScrollReveal key={o.id} delay={Math.min(idx * 55, 275)}>
                    <PreviewRow opportunity={o} onUnlock={() => scrollToId('plans')} />
                  </ScrollReveal>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-8">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={goToPage} />
              </div>
            )}

            <ScrollReveal delay={100}>
              <div className="mt-10 flex flex-col items-start gap-2 rounded-2xl border border-line bg-surface-muted px-5 py-4 text-sm text-content-muted dark:bg-surface/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p>Unlock commercial and contact details with a Recruitment Vendor Access plan.</p>
                <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1">
                  <button
                    type="button"
                    onClick={() => scrollToId('plans')}
                    className={PRIMARY_PILL_CTA_COMPACT_CLASS}
                  >
                    <span>View Access Plans</span>
                    <ArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
                  </button>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 4. VENDOR ONBOARDING PROCESS (HOW IT WORKS)                     */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <VendorProcessSection />

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 5. VENDOR VALUE COMPARISON (AGENCY ADVANTAGE)                   */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <VendorComparisonSection />

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 6. PLANS                                                       */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {!error && (
        <section id="plans" className="section-glow-navy relative border-t border-line bg-surface">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
            <ScrollReveal className="mx-auto mb-6 max-w-2xl text-center sm:mb-8">
              <Eyebrow align="center" className="mb-3">
                ACCESS THE FULL VAULT
              </Eyebrow>
              <h2 className="mt-2 font-serif-heading text-3xl font-bold leading-tight text-content sm:text-4xl">
                Choose Your Access Plan
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-content-muted">
                Full access to all Recruitment Vendor opportunities throughout your plan.
              </p>
            </ScrollReveal>

            <CurrencyExchangeBar
              baseCurrency={(plans[0]?.currency ?? 'INR').toUpperCase()}
              className="mb-6"
            />

            {loading ? (
              <div className="grid gap-5 sm:gap-6 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-72" />
                ))}
              </div>
            ) : plans.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface-muted px-6 py-10 text-center">
                <p className="text-sm text-content-muted">No plans are available right now.</p>
              </div>
            ) : (
              <div
                className={`grid items-stretch gap-5 sm:gap-6 sm:grid-cols-2 ${
                  plans.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
                }`}
              >
                {plans.map((plan, idx) => (
                  <ScrollReveal key={plan.id} delay={idx * 90} className="h-full">
                    <PlanCard
                      plan={plan}
                      popular={plan.durationDays === 90}
                      loading={buyingPlanId === plan.id}
                      disabled={buyingPlanId !== null}
                      onChoose={() => handleChoosePlan(plan)}
                    />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 7. VENDOR PARTNERSHIP & ONBOARDING ENQUIRY                      */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <VendorEnquirySection />

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 8. FAQ (MATCHING HOMEPAGE STICKY ACCORDION & SEARCH UI)        */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {!error && faqs.length > 0 && (
        <FaqSection
          items={faqs}
          eyebrow="FREQUENTLY ASKED QUESTIONS"
          title="Quick Answers"
          subtitle="Quick answers on vendor empanelment, RFP access, international billing, and direct procurement outreach."
          searchPlaceholder="Search questions (e.g. RFP, vendor plans, billing)..."
          ctaTitle="Our team can help you pick the right vendor plan."
        />
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* 6. FINAL CTA BANNER (COMPACT EXECUTIVE DESIGN)                  */}
      {/* ══════════════════════════════════════════════════════════════ */}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────── */

const PREVIEW_WRAPPER =
  'group card-premium relative flex h-full flex-col overflow-hidden rounded-2xl';

function RvaField({ label, value }: { label: string; value?: string | number | null }) {
  if (value === null || value === undefined || String(value).trim() === '') return null;
  return (
    <div className="flex flex-col gap-0.5 text-xs">
      <span className="font-semibold uppercase tracking-wide text-content-faint">{label}</span>
      <span className="whitespace-pre-line text-content">{value}</span>
    </div>
  );
}

/** A compact icon + label pill, mirroring the Opportunity Vault meta chips. */
function RvaChip({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-line bg-surface-muted/70 px-2.5 py-1 text-xs font-medium text-content-muted dark:bg-surface">
      {icon && <span className="shrink-0 text-content-faint">{icon}</span>}
      <span className="truncate">{children}</span>
    </span>
  );
}

/** The short source-workbook columns, rendered as space-saving chips. */
function RvaChips({ opportunity }: { opportunity: RvaOpportunity }) {
  const geography = opportunity.geography || opportunity.location;
  const published = formatDate(opportunity.publishedDate);
  return (
    <div className="flex flex-wrap gap-1.5">
      {opportunity.jobId && (
        <RvaChip icon={<IdIcon className="h-3.5 w-3.5" />}>#{opportunity.jobId}</RvaChip>
      )}
      <Badge variant="info" className="shrink-0">
        {opportunity.categoryLabel}
      </Badge>
      {opportunity.sector && (
        <RvaChip icon={<LayersIcon className="h-3.5 w-3.5" />}>{opportunity.sector}</RvaChip>
      )}
      {geography && <RvaChip icon={<PinIcon className="h-3.5 w-3.5" />}>{geography}</RvaChip>}
      {opportunity.experienceText && (
        <RvaChip icon={<BarsIcon className="h-3.5 w-3.5" />}>{opportunity.experienceText}</RvaChip>
      )}
      {published && <RvaChip>{published}</RvaChip>}
    </div>
  );
}

/** Full contact + application details, shown only when the viewer is entitled. */
function RvaFullDetails({ opportunity }: { opportunity: RvaOpportunity }) {
  if (!opportunity.isFullAccess) return null;
  return (
    <div className="mt-4 space-y-3 rounded-xl border border-line bg-surface-muted/60 p-3 dark:bg-surface/60">
      <RvaField label="Contact Person" value={opportunity.applicationContact} />
      <RvaField label="Other Details" value={opportunity.otherDetails} />
      <RvaField label="How to Apply" value={opportunity.howToApply} />
    </div>
  );
}

function PreviewCard({
  opportunity,
  onUnlock,
}: {
  opportunity: RvaOpportunity;
  onUnlock: () => void;
}) {
  const clickable = !opportunity.isFullAccess;
  return (
    <article
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onUnlock : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onUnlock();
              }
            }
          : undefined
      }
      className={`${PREVIEW_WRAPPER} p-5 ${
        clickable
          ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8943E] focus-visible:ring-offset-2'
          : ''
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#C8943E] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-brand-400/15 blur-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative flex items-start justify-end gap-3">
        {opportunity.isFullAccess ? (
          <Badge variant="success" className="shrink-0">
            Full access
          </Badge>
        ) : (
          <Badge variant="warning" className="shrink-0">
            <LockIcon className="mr-1 h-3 w-3" /> Locked
          </Badge>
        )}
      </div>

      <h3 className="relative mt-3 text-base font-bold leading-snug text-content transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">
        {opportunity.title}
      </h3>

      <div className="relative mt-3">
        <RvaChips opportunity={opportunity} />
      </div>

      <RvaFullDetails opportunity={opportunity} />
    </article>
  );
}

function PreviewRow({
  opportunity,
  onUnlock,
}: {
  opportunity: RvaOpportunity;
  onUnlock: () => void;
}) {
  const clickable = !opportunity.isFullAccess;
  return (
    <article
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? onUnlock : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onUnlock();
              }
            }
          : undefined
      }
      className={`group card-premium relative overflow-hidden rounded-2xl px-4 py-3 sm:px-5 sm:py-3.5 ${
        clickable
          ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8943E] focus-visible:ring-offset-2'
          : ''
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-transparent via-[#C8943E] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-bold leading-snug text-content transition-colors group-hover:text-brand-700 dark:group-hover:text-brand-300">
            {opportunity.title}
          </h3>
          <div className="mt-1.5">
            <RvaChips opportunity={opportunity} />
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 self-start sm:self-auto">
          {opportunity.isFullAccess ? (
            <Badge variant="success">Full access</Badge>
          ) : (
            <Badge variant="warning">
              <LockIcon className="mr-1 h-3 w-3" /> Locked
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-4">
        <RvaFullDetails opportunity={opportunity} />
      </div>
    </article>
  );
}

function getRvaPlanMeta(plan: RvaPlan, popular: boolean) {
  const days = plan.durationDays || 30;
  const labelLower = (plan.durationLabel || '').toLowerCase();

  if (
    days <= 45 ||
    (labelLower.includes('month') &&
      !labelLower.includes('3') &&
      !labelLower.includes('6') &&
      !labelLower.includes('12'))
  ) {
    return {
      image: '/images/rva_plan_monthly.jpg',
      badge: `${days} Days · Quick Start`,
      subtitle: 'Agile monthly corporate mandate access',
      cycleLabel: '/mo',
      tags: ['Instant Access', 'Direct RFPs'],
    };
  }

  if (days <= 120 || labelLower.includes('3') || labelLower.includes('quarter')) {
    return {
      image: '/images/rva_plan_quarterly.jpg',
      badge: `${days} Days · Growth Track`,
      subtitle: 'Quarterly vendor empanelment & RFPs',
      cycleLabel: '/3 mo',
      tags: popular ? ['Most Popular', 'Direct RFP'] : ['Growth Plan', 'Direct RFP'],
    };
  }

  if (days >= 360 || labelLower.includes('12') || labelLower.includes('year')) {
    return {
      image: '/images/rva_plan_semiannual.jpg',
      badge: `${days} Days · Annual Track`,
      subtitle: 'Full-year strategic procurement & mandates',
      cycleLabel: '/yr',
      tags: ['Best Value', 'Full Coverage'],
    };
  }

  const months = Math.max(1, Math.round(days / 30));
  return {
    image: '/images/rva_plan_semiannual.jpg',
    badge: `${days} Days · Enterprise Track`,
    subtitle: 'Long-term procurement & agency retainers',
    cycleLabel: `/${months} mo`,
    tags: ['Pro Retainer', 'Full Coverage'],
  };
}

function PlanCard({
  plan,
  popular,
  loading,
  disabled,
  onChoose,
}: {
  plan: RvaPlan;
  popular: boolean;
  loading: boolean;
  disabled: boolean;
  onChoose: () => void;
}) {
  const { formatPrice, resolvePlanPrice } = useCurrency();
  const [mobileFlipped, setMobileFlipped] = useState(false);
  const meta = getRvaPlanMeta(plan, popular);
  const resolved = resolvePlanPrice(plan);
  const hasDiscount = resolved.discountPercentage > 0 && resolved.regularPrice > resolved.price;
  const isAnnual = (plan.durationDays || 0) >= 360;
  const fallbackDesc =
    'Full access to Recruitment Vendor Access opportunities, direct contacts & RFP details.';
  const description = plan.description || fallbackDesc;

  return (
    <div
      className={`group relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-[20px] bg-white transition-all duration-300 ease-out active:scale-[0.985] [@media(hover:hover)]:lg:active:scale-100 [@media(hover:hover)]:lg:hover:-translate-y-1.5 dark:bg-[#0C1E38] ${
        popular || isAnnual
          ? 'border-2 border-[#D6952F] shadow-[0_16px_36px_-12px_rgba(214,149,47,0.35)] ring-2 ring-[#D6952F]/20 [@media(hover:hover)]:lg:hover:shadow-[0_20px_42px_-12px_rgba(214,149,47,0.45)]'
          : 'border border-[#E9E5DC] dark:border-white/10 [@media(hover:hover)]:lg:hover:border-[#D6952F] [@media(hover:hover)]:lg:hover:shadow-[0_16px_36px_-12px_rgba(6,27,54,0.12)] dark:[@media(hover:hover)]:lg:hover:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.5)]'
      } ${disabled ? 'opacity-65' : ''}`}
    >
      {/* Stretched Action Trigger (sibling of mobile flip toggle so interactive controls stay separate) */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) onChoose();
        }}
        aria-label={`Choose ${plan.durationLabel} plan (${formatPrice(resolved.price, resolved.currency)})`}
        className={`absolute inset-0 z-30 rounded-[20px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6952F] ${
          disabled ? 'cursor-not-allowed' : 'cursor-pointer'
        }`}
      />

      {(popular || isAnnual) && (
        <span className="pointer-events-none absolute left-4 top-3 z-30 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#D6952F] via-[#E2A746] to-[#B37E28] px-3 py-1 text-[10px] font-extrabold text-white shadow-md uppercase tracking-wider ring-2 ring-white/80 dark:ring-[#0C1E38]">
          {isAnnual ? 'Best Value' : 'Most Popular'}
        </span>
      )}

      {/* Mobile Tap-to-Flip Toggle Pill (sits above card trigger at z-40; hidden on hover-capable lg+ screens) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setMobileFlipped((prev) => !prev);
        }}
        aria-pressed={mobileFlipped}
        aria-label={mobileFlipped ? 'Show plan overview' : 'Show plan pricing'}
        className="[@media(hover:hover)]:lg:hidden absolute right-3 top-3 z-40 inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#061B36]/85 px-2.5 py-1 text-[10px] font-bold text-[#F0C27B] backdrop-blur-md shadow-sm cursor-pointer active:scale-95 transition-transform"
      >
        <span>{mobileFlipped ? '← Details' : 'View Pricing'}</span>
      </button>

      {/* Resting Front Card Content (fades out on hover or mobile flip) */}
      <div
        className={`transition-opacity duration-300 [@media(hover:hover)]:lg:group-hover:opacity-0 ${
          mobileFlipped ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Tailored Plan Cover Image */}
        <div className="relative h-36 w-full overflow-hidden bg-[#061B36]">
          <img
            src={meta.image}
            alt={plan.durationLabel}
            className="h-full w-full object-cover transition-transform duration-500 ease-out [@media(hover:hover)]:lg:group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#061B36]/85 via-[#061B36]/25 to-transparent"
          />
          <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B] drop-shadow-sm">
              {meta.badge}
            </span>
            {hasDiscount ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200 backdrop-blur-sm">
                Save {resolved.discountPercentage}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#F0C27B]/35 bg-[#061B36]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#F0C27B] backdrop-blur-sm">
                {resolved.currency}
              </span>
            )}
          </div>
        </div>

        {/* Front Card Body */}
        <div className="relative p-5 pb-0">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B] border border-[#F0C27B]/30 shadow-sm transition-all duration-300 [@media(hover:hover)]:lg:group-hover:scale-105 [@media(hover:hover)]:lg:group-hover:border-[#D6952F] [@media(hover:hover)]:lg:group-hover:text-white">
              <BriefcaseIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-['Poppins',system-ui,sans-serif] text-[1.1rem] font-bold leading-snug text-[#061B36] transition-colors [@media(hover:hover)]:lg:group-hover:text-[#D6952F] dark:text-white">
                {plan.durationLabel}
              </h3>
              <p className="mt-0.5 text-xs text-content-faint">{meta.subtitle}</p>
            </div>
          </div>

          <p className="mt-3 line-clamp-2 text-[0.84rem] leading-[1.55] text-[#5B6479] dark:text-[#AEB9D6]">
            {description}
          </p>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {meta.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[#061B36]/5 px-2 py-0.5 text-[10px] font-semibold text-content-muted dark:bg-white/5 dark:text-[#AEB9D6]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Resting Footer Action Row */}
      <div
        className={`relative mx-5 mb-5 mt-5 flex items-center justify-between gap-3 border-t border-[#F0ECE1] pt-3.5 transition-opacity duration-300 [@media(hover:hover)]:lg:group-hover:opacity-0 dark:border-white/10 ${
          mobileFlipped ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="flex flex-wrap items-baseline gap-1.5">
          {hasDiscount && (
            <span className="text-xs font-medium text-[#8D9CB0] line-through">
              {formatPrice(resolved.regularPrice, resolved.currency)}
            </span>
          )}
          <span className="text-lg font-extrabold text-[#061B36] dark:text-white">
            {formatPrice(resolved.price, resolved.currency)}
          </span>
          <span className="text-xs font-medium text-[#7A8A9E] dark:text-[#8D9CB0]">
            {meta.cycleLabel}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#061B36] text-[#F0C27B] border border-[#F0C27B]/30 transition-all duration-200 [@media(hover:hover)]:lg:group-hover:bg-[#D6952F] [@media(hover:hover)]:lg:group-hover:text-[#061B36] [@media(hover:hover)]:lg:group-hover:border-[#D6952F] [@media(hover:hover)]:lg:group-hover:translate-x-1"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2.2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </span>
      </div>

      {/* Hover / Mobile-Flip State: Flipped Background Image + Pricing Overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-300 ease-out [@media(hover:hover)]:lg:group-hover:opacity-100 ${
          mobileFlipped ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={meta.image}
          alt=""
          className={`h-full w-full object-cover transition-transform duration-700 ease-out [@media(hover:hover)]:lg:group-hover:[transform:rotateY(180deg)_scale(1.06)] ${
            mobileFlipped
              ? '[transform:rotateY(180deg)_scale(1.06)]'
              : '[transform:rotateY(0deg)_scale(1)]'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061B36]/95 via-[#061B36]/85 to-[#061B36]/75" />
      </div>

      <div
        className={`pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 text-white transition-all duration-300 ease-out [@media(hover:hover)]:lg:group-hover:opacity-100 ${
          mobileFlipped ? 'opacity-100' : 'opacity-0'
        } ${popular || isAnnual ? 'pt-12' : 'pt-12 [@media(hover:hover)]:lg:pt-5'}`}
      >
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
                {meta.badge}
              </span>
              <h3 className="mt-0.5 font-['Poppins',system-ui,sans-serif] text-[1.12rem] font-bold leading-snug text-white">
                {plan.durationLabel}
              </h3>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#F0C27B] border border-[#F0C27B]/40 backdrop-blur-sm">
              <BriefcaseIcon className="h-4 w-4" />
            </span>
          </div>

          <p className="mt-2 line-clamp-2 text-[0.8rem] leading-relaxed text-slate-200">
            {description}
          </p>

          <div className="mt-4 rounded-2xl border border-white/15 bg-[#061B36]/70 p-3.5 backdrop-blur-md">
            <div className="flex flex-wrap items-baseline gap-1.5">
              {hasDiscount && (
                <span className="text-xs font-medium text-slate-400 line-through">
                  {formatPrice(resolved.regularPrice, resolved.currency)}
                </span>
              )}
              <span className="text-2xl font-extrabold leading-none text-white">
                {formatPrice(resolved.price, resolved.currency)}
              </span>
              <span className="text-xs font-semibold text-slate-300">{meta.cycleLabel}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {hasDiscount && (
                <span className="rounded-full border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-emerald-300">
                  {resolved.discountPercentage}% OFF
                </span>
              )}
              <span className="rounded-full border border-[#D6952F]/50 bg-[#D6952F]/25 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#F0C27B]">
                {resolved.currency} Pricing
              </span>
              <span className="text-xs font-semibold text-emerald-400">Full Vendor Portal</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {meta.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm"
              >
                {tag}
              </span>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C27B]/75 bg-gradient-to-b from-[#0B2545] to-[#041226] px-4 py-1.5 text-xs font-semibold text-white shadow-sm dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]">
            <span>{loading ? 'Starting…' : 'Buy Now'}</span>
            <svg
              className="h-3.5 w-3.5 text-[#F0C27B] dark:text-[#061B36]"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.3}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
              />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
