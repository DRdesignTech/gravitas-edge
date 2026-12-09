'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, ReactNode, useEffect, useMemo, useState } from 'react';
import {
  fetchVaults,
  fetchPublicPricing,
  fetchOpportunities,
  fetchPublicOffers,
} from '@/lib/services';
import { BundleOfferRecord, PricingGroup, Vault, Opportunity } from '@/lib/types';
import { Skeleton, ErrorState, EmptyState } from '@/components/ui';
import { VaultCard } from '@/components/cards';
import VaultFinder from '@/components/marketing/VaultFinder';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/lib/auth';
import Eyebrow from '@/components/marketing/Eyebrow';
import HeroCarousel from '@/components/marketing/HeroCarousel';
import PriceLockBanner from '@/components/marketing/PriceLockBanner';
import InteractiveFeatureCards from '@/components/marketing/InteractiveFeatureCards';
import NoApplyCard from '@/components/marketing/NoApplyCard';
import HowItWorks from '@/components/marketing/HowItWorks';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import BundleOffersSection from '@/components/offers/BundleOffersSection';
import Testimonials from '@/components/marketing/Testimonials';
import LiveFreePreview from '@/components/marketing/LiveFreePreview';
import CountryDirectory from '@/components/marketing/CountryDirectory';
import ResumeUploadCard from '@/components/marketing/ResumeUploadCard';
import WhatsAppChannel from '@/components/marketing/WhatsAppChannel';
import FaqSection from '@/components/marketing/FaqSection';
import { WORLD_MAP_PATHS } from '@/components/marketing/worldMapData';
import { scrollToAnchor, scrollToHash } from '@/lib/scroll';
import {
  HiOutlineBriefcase,
  HiOutlineChartBar,
  HiOutlineGlobeAlt,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineUsers,
  HiSparkles,
} from 'react-icons/hi2';

const HERO_COUNTRIES = [
  { name: 'United Arab Emirates', code: 'AE', flag: '🇦🇪' },
  { name: 'Saudi Arabia', code: 'SA', flag: '🇸🇦' },
  { name: 'Singapore', code: 'SG', flag: '🇸🇬' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪' },
  { name: 'Qatar', code: 'QA', flag: '🇶🇦' },
  { name: 'Kenya', code: 'KE', flag: '🇰🇪' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦' },
  { name: 'United States', code: 'US', flag: '🇺🇸' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺' },
  { name: 'Oman', code: 'OM', flag: '🇴🇲' },
  { name: 'India', code: 'IN', flag: '🇮🇳' },
];

export default function Home() {
  const router = useRouter();
  const { user } = useAuth();
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [pricing, setPricing] = useState<PricingGroup[]>([]);
  const [offers, setOffers] = useState<BundleOfferRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recommendedVaultIds, setRecommendedVaultIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [oppsTotal, setOppsTotal] = useState(0);
  const [countriesCount, setCountriesCount] = useState(0);
  const [citiesCount, setCitiesCount] = useState(0);
  const [countryCounts, setCountryCounts] = useState<Record<string, number>>({});
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [talentTier, setTalentTier] = useState<'executive' | 'leadership' | 'global'>('executive');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([
      fetchVaults(),
      fetchPublicPricing(),
      fetchOpportunities({ limit: 100 }),
      fetchPublicOffers().catch(() => []),
    ])
      .then(([v, p, oppsRes, offersRes]) => {
        setVaults(v || []);
        setPricing(p || []);
        setOffers(Array.isArray(offersRes) ? offersRes : []);
        if (oppsRes?.meta?.totalItems) {
          setOppsTotal(oppsRes.meta.totalItems);
        }
        if (Array.isArray(oppsRes?.items)) {
          setOpportunities(oppsRes.items);
          const counts: Record<string, number> = {};
          oppsRes.items.forEach((o) => {
            if (o.country) {
              counts[o.country] = (counts[o.country] || 0) + 1;
            }
          });
          setCountryCounts(counts);
          const uniqueCountries = new Set(oppsRes.items.map((o) => o.country).filter(Boolean));
          const uniqueCities = new Set(oppsRes.items.map((o) => o.location).filter(Boolean));
          if (uniqueCountries.size > 0) setCountriesCount(uniqueCountries.size);
          if (uniqueCities.size > 0) setCitiesCount(uniqueCities.size);
        }
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Support arriving on the homepage with a hash (e.g. /#plans from another route).
  useEffect(() => {
    const scrollCurrentHash = () => {
      const hash = window.location.hash;
      if (!hash) return;
      if (hash === '#home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      scrollToHash(hash);
    };

    scrollCurrentHash();
    window.addEventListener('hashchange', scrollCurrentHash);
    return () => window.removeEventListener('hashchange', scrollCurrentHash);
  }, []);

  // Re-align hash scroll after async home sections finish loading so layout shifts don't miss the target.
  useEffect(() => {
    if (loading || !window.location.hash) return;
    const hash = window.location.hash;
    const timer = window.setTimeout(() => {
      if (hash === '#home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        scrollToHash(hash);
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [loading]);

  const scrollTo = (id: string) => {
    scrollToAnchor(id);
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCountry.trim()) params.set('country', selectedCountry.trim());
    router.push(`/opportunities${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleCountryClick = (countryName: string) => {
    router.push(`/opportunities?country=${encodeURIComponent(countryName)}`);
  };

  const [onlyRecommended, setOnlyRecommended] = useState(false);

  const visibleVaults = useMemo(() => {
    const list = [...vaults];
    if (recommendedVaultIds.size === 0) return list;
    const recommended = list.filter((v) => recommendedVaultIds.has(v.id));
    if (onlyRecommended) return recommended;
    const rest = list.filter((v) => !recommendedVaultIds.has(v.id));
    return [...recommended, ...rest];
  }, [vaults, recommendedVaultIds, onlyRecommended]);

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO — #home                                                */}

      {/* Offer announcement ticker bar (.offerbar) */}
      <div
        className="relative overflow-hidden bg-gradient-to-r from-[#C8842D] via-[#E9B566] to-[#C8842D] text-[#061B36] border-b border-[#061B36]/15 select-none"
        aria-label="Current offers"
      >
        <div className="pointer-events-none absolute top-0 bottom-0 left-0 w-[60px] z-10 bg-gradient-to-r from-[#C8842D] to-transparent" />
        <div className="pointer-events-none absolute top-0 bottom-0 right-0 w-[60px] z-10 bg-gradient-to-l from-[#C8842D] to-transparent" />
        <div className="flex w-max animate-[oscroll_38s_linear_infinite] hover:[animation-play-state:paused]">
          {[0, 1].map((copyIndex) => (
            <div key={copyIndex} className="flex shrink-0 items-center">
              <button
                type="button"
                onClick={() => router.push('/bundles')}
                className="inline-flex items-center gap-2 px-[26px] py-[10px] text-[0.84rem] font-semibold whitespace-nowrap text-[#061B36] relative after:content-['✦'] after:absolute after:-right-1.5 after:text-[#061B36]/45 after:text-[0.7rem] hover:opacity-90 bg-transparent border-0 cursor-pointer"
              >
                <span className="bg-[#061B36] text-[#F6D58A] text-[0.64rem] font-extrabold tracking-[0.08em] px-2 py-[3px] rounded-full">
                  OFFER
                </span>
                <span>
                  <b>Build Your Bundle</b> Multi-region + Global vaults, save <b>20%</b> ·{' '}
                  <u className="no-underline border-b-[1.5px] border-[#061B36] font-bold hover:border-b-[2.5px]">
                    Build now
                  </u>
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollTo('free-preview')}
                className="inline-flex items-center gap-2 px-[26px] py-[10px] text-[0.84rem] font-semibold whitespace-nowrap text-[#061B36] relative after:content-['✦'] after:absolute after:-right-1.5 after:text-[#061B36]/45 after:text-[0.7rem] hover:opacity-90 bg-transparent border-0 cursor-pointer"
              >
                <span className="bg-[#061B36] text-[#F6D58A] text-[0.64rem] font-extrabold tracking-[0.08em] px-2 py-[3px] rounded-full">
                  FREE
                </span>
                <span>
                  Explore the <b>Free Preview</b> before you subscribe ·{' '}
                  <u className="no-underline border-b-[1.5px] border-[#061B36] font-bold hover:border-b-[2.5px]">
                    Preview jobs
                  </u>
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollTo('vaults')}
                className="inline-flex items-center gap-2 px-[26px] py-[10px] text-[0.84rem] font-semibold whitespace-nowrap text-[#061B36] relative after:content-['✦'] after:absolute after:-right-1.5 after:text-[#061B36]/45 after:text-[0.7rem] hover:opacity-90 bg-transparent border-0 cursor-pointer"
              >
                <span className="bg-[#061B36] text-[#F6D58A] text-[0.64rem] font-extrabold tracking-[0.08em] px-2 py-[3px] rounded-full">
                  GLOBAL
                </span>
                <span>
                  <b>Global Career Access</b> from <b>$39/mo</b>, one subscription for{' '}
                  {countriesCount > 0 ? `${countriesCount} countries` : '24 countries'} ·{' '}
                  <u className="no-underline border-b-[1.5px] border-[#061B36] font-bold hover:border-b-[2.5px]">
                    See vaults
                  </u>
                </span>
              </button>

              <Link
                href="/opportunities"
                className="inline-flex items-center gap-2 px-[26px] py-[10px] text-[0.84rem] font-semibold whitespace-nowrap text-[#061B36] relative after:content-['✦'] after:absolute after:-right-1.5 after:text-[#061B36]/45 after:text-[0.7rem] hover:opacity-90 no-underline cursor-pointer"
              >
                <span className="bg-[#061B36] text-[#F6D58A] text-[0.64rem] font-extrabold tracking-[0.08em] px-2 py-[3px] rounded-full">
                  LIVE
                </span>
                <span>
                  <b>{oppsTotal > 0 ? `${oppsTotal} live roles` : '500+ live roles'}</b> across{' '}
                  <b>{countriesCount > 0 ? `${countriesCount} countries` : '24 countries'}</b> right
                  now ·{' '}
                  <u className="no-underline border-b-[1.5px] border-[#061B36] font-bold hover:border-b-[2.5px]">
                    Explore opportunities
                  </u>
                </span>
              </Link>

              <Link
                href="/opportunities?country=United+Arab+Emirates"
                className="inline-flex items-center gap-2 px-[26px] py-[10px] text-[0.84rem] font-semibold whitespace-nowrap text-[#061B36] relative after:content-['✦'] after:absolute after:-right-1.5 after:text-[#061B36]/45 after:text-[0.7rem] hover:opacity-90 no-underline cursor-pointer"
              >
                <span className="bg-[#061B36] text-[#F6D58A] text-[0.64rem] font-extrabold tracking-[0.08em] px-2 py-[3px] rounded-full">
                  NEW
                </span>
                <span>
                  Just added: <b>Regional Operations Lead</b> in Dubai ·{' '}
                  <u className="no-underline border-b-[1.5px] border-[#061B36] font-bold hover:border-b-[2.5px]">
                    View UAE
                  </u>
                </span>
              </Link>

              <button
                type="button"
                onClick={() => scrollTo('vaults')}
                className="inline-flex items-center gap-2 px-[26px] py-[10px] text-[0.84rem] font-semibold whitespace-nowrap text-[#061B36] relative after:content-['✦'] after:absolute after:-right-1.5 after:text-[#061B36]/45 after:text-[0.7rem] hover:opacity-90 bg-transparent border-0 cursor-pointer"
              >
                <span className="bg-[#061B36] text-[#F6D58A] text-[0.64rem] font-extrabold tracking-[0.08em] px-2 py-[3px] rounded-full">
                  PREMIER
                </span>
                <span>
                  <b>Executive Premier Access</b> Multi-region &amp; International in one vault ·{' '}
                  <u className="no-underline border-b-[1.5px] border-[#061B36] font-bold hover:border-b-[2.5px]">
                    Learn more
                  </u>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Hero Section (.hero) with Dynamic Carousel */}
      <HeroCarousel
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCountry={selectedCountry}
        setSelectedCountry={setSelectedCountry}
        handleHeroSearch={handleHeroSearch}
        countriesList={HERO_COUNTRIES}
        countryCounts={countryCounts}
        handleCountryClick={handleCountryClick}
        oppsTotal={oppsTotal}
        countriesCount={countriesCount}
        citiesCount={citiesCount}
        scrollTo={scrollTo}
      />

      {/* 3 Trust Features Strip right below Hero (.hstrip) */}
      <div className="bg-[#061B36] border-t border-white/[0.08]">
        <div className="mx-auto max-w-[1180px] px-5 grid grid-cols-3">
          <ScrollReveal
            delay={0}
            className="flex flex-col items-center gap-2 py-[22px] px-2.5 text-white font-semibold text-[0.95rem] text-center max-[600px]:text-[0.8rem] max-[600px]:py-4 max-[600px]:px-1.5"
          >
            <svg
              className="w-6 h-6 stroke-[#D6952F] fill-none stroke-[1.6]"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
            </svg>
            <span>Curated Opportunities</span>
          </ScrollReveal>
          <ScrollReveal
            delay={100}
            className="flex flex-col items-center gap-2 py-[22px] px-2.5 text-white font-semibold text-[0.95rem] text-center max-[600px]:text-[0.8rem] max-[600px]:py-4 max-[600px]:px-1.5 border-l border-white/[0.12]"
          >
            <svg
              className="w-6 h-6 stroke-[#D6952F] fill-none stroke-[1.6]"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
            </svg>
            <span>Direct Hiring Contacts</span>
          </ScrollReveal>
          <ScrollReveal
            delay={200}
            className="flex flex-col items-center gap-2 py-[22px] px-2.5 text-white font-semibold text-[0.95rem] text-center max-[600px]:text-[0.8rem] max-[600px]:py-4 max-[600px]:px-1.5 border-l border-white/[0.12]"
          >
            <svg
              className="w-6 h-6 stroke-[#D6952F] fill-none stroke-[1.6]"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" />
            </svg>
            <span>Global Markets</span>
          </ScrollReveal>
        </div>
      </div>

      {/* Price Lock Promotional Strip for Guest Users */}
      <PriceLockBanner onViewPlans={() => scrollTo('plans')} />

      {/* 2. WHAT GRAVITAS EDGE DOES — #what                             */}
      <section
        id="what"
        className="py-6 sm:py-7 bg-[#FEFDF9] dark:bg-[#06142A] text-[#1A2236] dark:text-[#EAEFFB]"
      >
        {/* Retain anchor IDs for scroll compatibility */}
        <span id="why-gravitas-edge" className="sr-only" />
        <span id="what-we-do" className="sr-only" />

        <div className="mx-auto max-w-[1180px] px-5">
          {/* Top row: Text on left, "No Apply Now button" card on right */}
          <div className="grid grid-cols-1 min-[861px]:grid-cols-[1.1fr_0.9fr] gap-10 items-center">
            <ScrollReveal direction="left">
              <Eyebrow>What Gravitas Edge does</Eyebrow>
              <h2 className="text-[#061B36] dark:text-[#F2F5FA] font-bold tracking-[-0.02em] leading-[1.15] text-[clamp(1.7rem,3.4vw,2.5rem)] mb-2 font-sans">
                Skip the portals. Connect directly.
              </h2>
              <p className="text-[#5B6479] dark:text-[#9FB0CC] text-[1.05rem] leading-[1.55] max-w-[640px]">
                We curate live roles from recruiter networks, hiring managers, and direct
                announcements—organized by country, city, and seniority with hiring contacts where
                available.
              </p>
            </ScrollReveal>

            <NoApplyCard />
          </div>

          {/* Bottom row: Interactive 3D animated feature cards */}
          <InteractiveFeatureCards
            onScrollTo={scrollTo}
            onOpenOpportunities={() => router.push('/opportunities')}
          />
        </div>
      </section>

      {/* 4. HOW IT WORKS — #how-it-works                                 */}
      <HowItWorks />

      {/* 5. EXPLORE OPPORTUNITIES BY COUNTRY — #countries               */}
      <CountryDirectory opportunities={opportunities} />
      {/* 6. LIVE FREE PREVIEW — #preview / #free-preview                 */}
      {loading ? (
        <section id="preview" className="relative py-6 sm:py-7 bg-[#FEFDF9] dark:bg-[#06142A]">
          <div id="free-preview" className="absolute top-0" aria-hidden="true" />
          <div className="mx-auto max-w-[1180px] px-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[18px]">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-[14px]" />
              ))}
            </div>
          </div>
        </section>
      ) : error ? (
        <section id="preview" className="relative py-6 sm:py-7 bg-[#FEFDF9] dark:bg-[#06142A]">
          <div id="free-preview" className="absolute top-0" aria-hidden="true" />
          <div className="mx-auto max-w-[1180px] px-5">
            <ErrorState message={error} onRetry={load} />
          </div>
        </section>
      ) : (
        <LiveFreePreview vaults={vaults} loading={false} error="" onRetry={load} />
      )}

      {/* 7. OPPORTUNITY VAULTS — #vaults                                */}
      <section
        id="vaults"
        className="section-glow-navy relative border-t border-line bg-surface dark:bg-surface-elevated/50"
      >
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <ScrollReveal className="max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6952F]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D6952F]">
                  <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
                  Curated Career Channels
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-content sm:text-3xl">
                Find where you fit.
              </h2>
              <p className="mt-2 text-sm text-content-muted sm:text-base">
                Roles segmented by seniority, pay band, and target region.
              </p>
            </ScrollReveal>
            <div className="flex flex-wrap items-center gap-2">
              {user && (
                <ScrollReveal delay={120}>
                  <Link
                    href="/dashboard/vaults"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-bold text-content transition hover:border-[#D6952F] hover:text-[#D6952F] dark:bg-surface-elevated"
                  >
                    My Vaults Directory →
                  </Link>
                </ScrollReveal>
              )}
            </div>
          </div>

          {!loading && !error && vaults.length > 0 && (
            <ScrollReveal delay={100}>
              <VaultFinder
                vaults={vaults}
                recommended={recommendedVaultIds}
                onRecommendedChange={setRecommendedVaultIds}
                onlyRecommended={onlyRecommended}
                onToggleOnlyRecommended={setOnlyRecommended}
              />
            </ScrollReveal>
          )}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : vaults.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface dark:bg-surface-elevated">
              <EmptyState
                title="No vaults yet"
                description="Vaults will appear here as they are published."
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 pt-2">
              {visibleVaults.map((v, idx) => (
                <ScrollReveal key={v.id} delay={(idx % 3) * 90} className="h-full">
                  <VaultCard
                    vault={v}
                    recommended={recommendedVaultIds.has(v.id)}
                    pricingGroup={pricing.find((g) => g.vault.id === v.id)}
                  />
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* Contextual Multi-Vault Bundles & Combo Builder */}
          {!loading && !error && pricing.length >= 2 && offers.length > 0 && (
            <ScrollReveal delay={120}>
              <BundleOffersSection groups={pricing} offers={offers} variant="compact" />
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* 8. WHATSAPP FREE CONNECTION — #whatsapp-free-2                 */}
      <section
        id="whatsapp-free-2"
        className="section-glow relative border-t border-line bg-surface-muted"
      >
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
          <WhatsAppChannel
            title="Stay connected through WhatsApp"
            description="Get the latest opportunities, alerts and platform updates."
            actionLabel="Join on WhatsApp"
          />
        </div>
      </section>

      {/* 10. UPLOAD RESUME — #upload-resume                              */}
      <section
        id="upload-resume"
        className="relative overflow-hidden border-t border-[#EAE1CF] bg-[#FAF8F4] text-[#061B36] dark:border-white/10 dark:bg-[#061B36] dark:text-white"
      >
        {/* Subtle Dotted World Map Watermark (Top-Left) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-[440px] w-[72%] lg:w-[52%] opacity-55 dark:opacity-25"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 82% at 22% 38%, rgba(0,0,0,1) 35%, transparent 92%)',
            maskImage:
              'radial-gradient(ellipse 85% 82% at 22% 38%, rgba(0,0,0,1) 35%, transparent 92%)',
          }}
        >
          <svg
            viewBox="0 0 1000 500"
            className="h-full w-full"
            preserveAspectRatio="xMinYMin slice"
          >
            <defs>
              <pattern id="upload-world-dots" width="5" height="5" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.35" fill="#94A3B8" />
              </pattern>
            </defs>
            {WORLD_MAP_PATHS.map((p) => (
              <path key={p.n} d={p.d} fill="url(#upload-world-dots)" />
            ))}
          </svg>
        </div>

        {/* London Shard, City Hall & Thames Skyline Backdrop (Upper-Right) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-[390px] sm:h-[440px] lg:h-[470px] w-full md:w-[60%] lg:w-[46%] overflow-hidden"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.92) 32%, black 60%)',
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.92) 32%, black 60%)',
          }}
        >
          <img
            src="/images/upload_resume_london_day.jpg"
            alt=""
            loading="lazy"
            className="h-full w-full -scale-x-100 object-cover object-[35%_100%] opacity-85 brightness-[1.06] contrast-[0.95] saturate-[0.85] dark:opacity-40"
          />
          {/* Soft warm-ivory edge blends (top sky, left edge, and bottom river) */}
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#FAF8F4] via-[#FAF8F4]/60 to-transparent dark:from-[#061B36] dark:via-[#061B36]/60" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#FAF8F4] via-[#FAF8F4]/70 to-transparent dark:from-[#061B36] dark:via-[#061B36]/75" />
          <div className="absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-[#FAF8F4] via-[#FAF8F4]/65 to-transparent dark:from-[#061B36] dark:via-[#061B36]/70" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-5 py-8 sm:py-10">
          {/* Centered Executive Header */}
          <ScrollReveal className="mx-auto max-w-3xl text-center">
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              <span
                aria-hidden="true"
                className="h-px w-10 sm:w-20 bg-gradient-to-r from-transparent to-[#C8943E]/75"
              />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#7A6540] dark:text-[#F0C27B]">
                Executive Talent. Global Opportunity.
              </span>
              <span
                aria-hidden="true"
                className="h-px w-10 sm:w-20 bg-gradient-to-l from-transparent to-[#C8943E]/75"
              />
            </div>

            <h2 className="mt-2.5 sm:mt-3 font-serif-heading text-[1.9rem] font-bold tracking-[-0.02em] text-[#061B36] dark:text-white sm:text-[2.65rem] lg:text-[2.9rem] leading-[1.12]">
              Upload your resume. Let the right{' '}
              <span className="block sm:inline text-[#C8943E] dark:text-[#F0C27B]">
                roles find you.
              </span>
            </h2>

            <p className="mx-auto mt-2.5 max-w-2xl text-sm leading-relaxed text-[#475569] dark:text-[#C9D3EA] sm:text-[1rem]">
              Position your profile for pre-market roles across London, UAE, Singapore, North
              America &amp; global corridors.
            </p>
          </ScrollReveal>

          <div className="mt-7 sm:mt-8 grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Left Column (5 cols, desktop): Interactive Visibility Preview Card */}
            <div className="hidden lg:block min-w-0 lg:order-1 lg:col-span-5">
              <ScrollReveal direction="left" className="h-full">
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#EAE1CF] bg-white/95 p-6 shadow-[0_18px_45px_-22px_rgba(6,27,54,0.16)] dark:border-[#1E3557] dark:bg-[#0D2038]/95">
                  {/* Subtle Westminster / Big Ben Bottom-Right Watermark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 right-0 h-56 w-[85%] overflow-hidden"
                  >
                    <img
                      src="/images/upload_resume_westminster.jpg"
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover object-right-bottom opacity-[0.28] grayscale-[45%] sepia-[15%] contrast-110 dark:opacity-[0.18]"
                      style={{
                        WebkitMaskImage:
                          'linear-gradient(to top left, black 35%, transparent 90%)',
                        maskImage: 'linear-gradient(to top left, black 35%, transparent 90%)',
                      }}
                    />
                  </div>

                  <div className="relative z-10">
                    {/* Top Label + Gold Hairline */}
                    <div className="border-b border-[#EFE8D8] pb-3.5 dark:border-white/10">
                      <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#B37C24] dark:text-[#F0C27B]">
                        Preview Your Visibility
                      </span>
                    </div>

                    {/* Interactive Pill Tab Bar */}
                    <div className="mt-4 grid grid-cols-3 gap-1 rounded-full border border-[#EAE1CF] bg-[#F7F4EE] p-1 dark:border-[#1E3557] dark:bg-[#071529]">
                      {[
                        { id: 'executive' as const, label: 'Executive', Icon: HiOutlineBriefcase },
                        { id: 'leadership' as const, label: 'Leadership', Icon: HiOutlineUsers },
                        { id: 'global' as const, label: 'Global', Icon: HiOutlineGlobeAlt },
                      ].map(({ id, label, Icon }) => {
                        const active = talentTier === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setTalentTier(id)}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 px-2.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                              active
                                ? 'bg-[#061B36] text-white shadow-xs dark:bg-[#D6952F] dark:text-[#061B36]'
                                : 'text-[#475569] hover:text-[#061B36] dark:text-[#AEB9D6] dark:hover:text-white'
                            }`}
                          >
                            <Icon
                              className={`h-3.5 w-3.5 shrink-0 ${
                                active
                                  ? 'text-[#F0C27B] dark:text-[#061B36]'
                                  : 'text-[#5B6479] dark:text-[#AEB9D6]'
                              }`}
                              aria-hidden="true"
                            />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Tier Details */}
                    {(() => {
                      const tierDetails = {
                        executive: {
                          heading: 'C-Suite, VP & Board Search',
                          sub: '15+ yrs · Direct Retained Search Desks',
                          points: [
                            {
                              text: 'Auto-discover hidden opportunities across executive talent markets',
                              Icon: HiOutlineSparkles,
                            },
                            {
                              text: 'Matched against exclusive, high-impact roles',
                              Icon: HiOutlineChartBar,
                            },
                            {
                              text: 'Priority visibility for London, Dubai & U.S. boards',
                              Icon: HiOutlineGlobeAlt,
                            },
                          ],
                        },
                        leadership: {
                          heading: 'Director & Senior Functional Heads',
                          sub: '10–15 yrs · Technology, Finance & Strategy',
                          points: [
                            {
                              text: 'Highlights domain expertise & team scale metrics',
                              Icon: HiOutlineSparkles,
                            },
                            {
                              text: 'Instant AI fit scoring on every vault role',
                              Icon: HiOutlineChartBar,
                            },
                            {
                              text: 'Update or replace your CV anytime in one click',
                              Icon: HiOutlineGlobeAlt,
                            },
                          ],
                        },
                        global: {
                          heading: 'Cross-Border & Relocation Corridors',
                          sub: 'International & Remote Leadership Tracks',
                          points: [
                            {
                              text: 'Signals visa, relocation & multi-market readiness',
                              Icon: HiOutlineSparkles,
                            },
                            {
                              text: 'Matches UAE tax-free, UK, Europe & APAC roles',
                              Icon: HiOutlineChartBar,
                            },
                            {
                              text: 'Never shared externally without explicit consent',
                              Icon: HiOutlineGlobeAlt,
                            },
                          ],
                        },
                      }[talentTier];

                      return (
                        <div className="mt-6">
                          <h3 className="font-serif-heading text-[1.45rem] font-bold leading-snug text-[#061B36] dark:text-white">
                            {tierDetails.heading}
                          </h3>
                          <p className="mt-1 text-sm font-semibold text-[#C8842D] dark:text-[#F0C27B]">
                            {tierDetails.sub}
                          </p>
                          <ul className="mt-5 space-y-4">
                            {tierDetails.points.map(({ text, Icon }) => (
                              <li key={text} className="flex items-start gap-3">
                                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FBF0DC] text-[#9A6719] ring-1 ring-[#C8943E]/25 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                                  <Icon className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <span className="text-[13.5px] leading-snug text-[#334155] dark:text-[#D8E1F2]">
                                  {text}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Bottom Privacy Strip */}
                  <div className="relative z-10 mt-6 flex items-center gap-2 border-t border-[#EFE8D8] pt-4 text-xs text-[#475569] dark:border-white/10 dark:text-[#AEB9D6]">
                    <HiOutlineShieldCheck
                      className="h-4 w-4 shrink-0 text-[#B37C24] dark:text-[#F0C27B]"
                      aria-hidden="true"
                    />
                    <span>
                      Your data is safe with us.{' '}
                      <strong className="font-bold text-[#061B36] dark:text-white">
                        100% private.
                      </strong>
                    </span>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Right Column (7 cols): Elevated Interactive ResumeUploadCard */}
            <div className="min-w-0 order-1 lg:order-2 lg:col-span-7 relative">
              <ScrollReveal direction="right" delay={100} className="h-full">
                <div className="relative h-full text-[#061B36]">
                  <ResumeUploadCard />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* 11. TESTIMONIALS — #testimonials                                 */}
      <Testimonials />

      {/* 12. FAQ — #faq                                                  */}
      <FaqSection />
    </div>
  );
}
