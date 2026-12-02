'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  HiSparkles,
  HiShieldCheck,
  HiOutlineBuildingOffice2,
  HiOutlineGlobeAmericas,
  HiMapPin,
  HiChevronDown,
  HiCheck,
  HiMagnifyingGlass,
} from 'react-icons/hi2';

export interface HeroSlide {
  id: string;
  badge: string;
  badgeIcon?: React.ReactNode;
  topic: string; // e.g. "Platform Overview", "How It Works", "Core Features", "Candidate Benefits"
  titleLeading: string;
  titleHighlight: string;
  subtitle: string;
  bulletPoints: string[];
  ctaPrimary: {
    label: string;
    href: string;
  };
  ctaSecondary?: {
    label: string;
    href: string;
  };
  image: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'global-overview',
    topic: 'Global Platform Overview',
    badge: 'Curated Cross-Border Career Vaults',
    badgeIcon: <HiOutlineGlobeAmericas className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Find opportunities across borders.',
    titleHighlight: 'Before they reach the usual job portals.',
    subtitle:
      'Gravitas Edge connects ambitious professionals directly with unadvertised, confidential leadership roles and multinational vacancies across 24+ countries.',
    bulletPoints: [
      'Pre-vetted cross-border opportunities',
      'Exclusive UK, UAE, US, Singapore & Global hubs',
      'Direct hiring manager application pathways',
    ],
    ctaPrimary: {
      label: 'Explore Free Preview →',
      href: '#free-preview',
    },
    ctaSecondary: {
      label: 'See Vaults & Pricing',
      href: '#vaults',
    },
    image: '/images/hero_slide_global.jpg',
  },
  {
    id: 'how-it-works',
    topic: 'How It Works & Process',
    badge: 'Transparent 4-Step Career Progression',
    badgeIcon: <HiSparkles className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'From instant discovery',
    titleHighlight: 'to direct hiring manager outreach.',
    subtitle:
      'Preview real listings for free, filter by your target country and experience tier, unlock targeted regional vaults, and bypass noisy job boards with verified direct contact points.',
    bulletPoints: [
      '1. Free Preview live roles before subscribing',
      '2. Filter by 60+ cities & specific seniority tiers',
      '3. Unlock contact details and submit directly',
    ],
    ctaPrimary: {
      label: 'See How It Works →',
      href: '#how',
    },
    ctaSecondary: {
      label: 'Explore Country Directory',
      href: '#country-directory',
    },
    image: '/images/hero_redesign.jpg',
  },
  {
    id: 'core-features',
    topic: 'Platform Features & Vaults',
    badge: 'Curated Vaults & AI Assistance',
    badgeIcon: <HiOutlineBuildingOffice2 className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Intelligent career tools built',
    titleHighlight: 'for high-impact talent.',
    subtitle:
      'Explore country-level directories, interactive world maps, real-time job filters, 24/7 AI navigation assistance, and one-click CV review to accelerate your global placements.',
    bulletPoints: [
      'Real-time country & industry directory with interactive map',
      'Interactive AI chatbot guidance & instant FAQ answers',
      'Automated expiry removal — only 100% active roles',
    ],
    ctaPrimary: {
      label: 'Find Your Vault →',
      href: '#vaults',
    },
    ctaSecondary: {
      label: 'Explore Live Roles',
      href: '/opportunities',
    },
    image: '/images/hero_slide_features.jpg',
  },
  {
    id: 'candidate-benefits',
    topic: 'Candidate Benefits & Value',
    badge: 'Premier Executive Advantage',
    badgeIcon: <HiShieldCheck className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Skip the recruiter black hole.',
    titleHighlight: 'Gain direct access to decision-makers.',
    subtitle:
      'Save months of aimless applications. One single membership gives you unmasked recruiter emails, tax-free compensation packages in UAE, and global relocation intelligence.',
    bulletPoints: [
      'No third-party recruiter spam or stale listings',
      'Tax-free comp & relocation opportunities',
      'Up to 20% bundle savings with multi-region access',
    ],
    ctaPrimary: {
      label: 'Unlock Executive Access →',
      href: '/bundles',
    },
    ctaSecondary: {
      label: 'Read Member Reviews',
      href: '#testimonials',
    },
    image: '/images/hero_slide_benefits.jpg',
  },
];

interface HeroCarouselProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedCountry: string;
  setSelectedCountry: (val: string) => void;
  handleHeroSearch: (e: React.FormEvent) => void;
  countriesList: { name: string; code: string; flag: string }[];
  countryCounts: Record<string, number>;
  handleCountryClick: (name: string) => void;
  oppsTotal: number;
  countriesCount: number;
  citiesCount: number;
  scrollTo: (id: string) => void;
}

export default function HeroCarousel({
  searchQuery,
  setSearchQuery,
  selectedCountry,
  setSelectedCountry,
  handleHeroSearch,
  countriesList,
  countryCounts,
  handleCountryClick,
  oppsTotal,
  countriesCount,
  citiesCount,
  scrollTo,
}: HeroCarouselProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const countryRef = useRef<HTMLDivElement>(null);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pauseTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  const marqueeCountries = useMemo(
    () => countriesList.filter((c) => c.code !== 'IN'),
    [countriesList],
  );

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countriesList;
    return countriesList.filter((c) => c.name.toLowerCase().includes(q));
  }, [countriesList, countrySearch]);

  const activeCountryObj = useMemo(
    () => countriesList.find((c) => c.name === selectedCountry) ?? null,
    [countriesList, selectedCountry],
  );

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (countryRef.current && !countryRef.current.contains(e.target as Node)) {
        setCountryOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCountryOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  // When user clicks on hero section category tabs, pause for 6s then automatically resume
  const handleTabClick = (idx: number) => {
    setCurrentSlideIndex(idx);
    setIsPaused(true);

    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
    }

    pauseTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 6000);
  };

  // Clean up any pending pause timer on unmount
  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  // Keep the active hero tab scrolled into view inside the horizontal tab strip
  useEffect(() => {
    const container = tabsContainerRef.current;
    const activeTab = tabRefs.current[currentSlideIndex];
    if (!container || !activeTab) return;
    if (container.scrollWidth <= container.clientWidth) return;

    const targetLeft =
      activeTab.offsetLeft - container.clientWidth / 2 + activeTab.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [currentSlideIndex]);

  // Auto-rotate every 6 seconds in a continuous circular loop
  // Never pauses for mouse hover or any other page interactions,
  // except when the user explicitly clicks a category tab (which pauses for 6s).
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const slide = HERO_SLIDES[currentSlideIndex];
  const nextSlideIndex = (currentSlideIndex + 1) % HERO_SLIDES.length;
  const nextSlideData = HERO_SLIDES[nextSlideIndex];

  return (
    <section
      id="home"
      aria-label="Hero Carousel"
      className="relative bg-[#061B36] text-white pt-[90px] pb-[104px] max-[900px]:pt-10 max-[900px]:pb-14 max-[640px]:pt-6 max-[640px]:pb-10 isolate"
    >
      {/* Clipped Background Images & Scrims Layer (allows dropdowns to overflow cleanly) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[-1]">
        {HERO_SLIDES.map((s, index) => {
          const isActive = index === currentSlideIndex;
          const isPrev = index === (currentSlideIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;

          return (
            <div
              key={s.id}
              className={`pointer-events-none absolute top-0 right-0 bottom-0 w-[72%] max-[900px]:w-full z-[-2] bg-cover bg-no-repeat transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                isActive
                  ? 'opacity-100 translate-x-0 scale-100'
                  : isPrev
                  ? 'opacity-0 -translate-x-20 scale-105 pointer-events-none'
                  : 'opacity-0 translate-x-20 scale-95 pointer-events-none'
              } [background-position:center_30%] max-[900px]:[background-position:70%_30%]`}
              style={{
                backgroundImage: `url(${s.image})`,
              }}
            />
          );
        })}

        {/* Gradient Scrims for text contrast */}
        <div
          className="pointer-events-none absolute inset-0 z-[-1] hidden min-[901px]:block"
          style={{
            background:
              'linear-gradient(90deg, #061B36 0%, #061B36 42%, rgba(6,27,54,0.85) 54%, rgba(6,27,54,0.3) 72%, rgba(6,27,54,0) 100%), linear-gradient(0deg, rgba(6,27,54,0.65), rgba(6,27,54,0) 40%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-[-1] min-[901px]:hidden block"
          style={{
            background:
              'linear-gradient(90deg, rgba(6,27,54,0.94), rgba(6,27,54,0.75)), linear-gradient(0deg, #061B36, rgba(6,27,54,0) 40%)',
          }}
        />
      </div>

      {/* Main Container - aligned exactly with Header (max-w-[1320px] px-5) */}
      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-5">
        {/* Slide Navigation Category Pills */}
        <div
          ref={tabsContainerRef}
          className="relative flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 mb-3.5 sm:mb-4 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => handleTabClick(idx)}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10.5px] sm:text-[0.72rem] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                idx === currentSlideIndex
                  ? 'bg-[#D6952F] text-[#061B36] shadow-[0_4px_12px_rgba(214,149,47,0.35)]'
                  : 'bg-white/10 hover:bg-white/20 text-[#C9D3EA] border border-white/10'
              }`}
            >
              <span>{s.topic}</span>
            </button>
          ))}
        </div>

        {/* Fixed-height Grid Stack: sizes automatically to the tallest slide so the hero never shrinks or jumps */}
        <div className="grid">
          {HERO_SLIDES.map((s, idx) => {
            const isActive = idx === currentSlideIndex;
            return (
              <div
                key={isActive ? `${s.id}-active` : s.id}
                aria-hidden={!isActive}
                className={`col-start-1 row-start-1 ${
                  isActive
                    ? 'hero-slide-scroll relative z-10'
                    : 'invisible opacity-0 pointer-events-none select-none'
                }`}
              >
                <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-[0.6rem]">
                  {s.badgeIcon}
                  <span className="text-[10.5px] sm:text-[0.78rem] font-bold tracking-[0.12em] sm:tracking-[0.14em] uppercase text-[#F0C27B]">
                    {s.badge}
                  </span>
                </div>

                <h1 className="text-white font-bold tracking-[-0.02em] leading-[1.15] text-[1.75rem] sm:text-[clamp(2.1rem,4.8vw,3.5rem)] max-w-[800px]">
                  {s.titleLeading}{' '}
                  <em className="not-italic text-[#D6952F]">{s.titleHighlight}</em>
                </h1>

                {/* Subtitle */}
                <p className="text-[#C9D3EA] text-sm sm:text-[1.1rem] leading-[1.55] max-w-[640px] mt-2.5 sm:mt-[16px] mb-4 sm:mb-[18px]">
                  {s.subtitle}
                </p>

                {/* Quick bullet highlights (hidden on compact mobile to keep search & CTAs above the fold) */}
                <div className="hidden sm:grid sm:grid-cols-3 gap-2.5 max-w-[720px] mb-[24px]">
                  {s.bulletPoints.map((point, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 bg-white/[0.07] backdrop-blur-sm border border-white/10 rounded-lg px-2.5 py-1.5 text-[0.8rem] text-slate-200"
                    >
                      <span className="text-[#D6952F] font-bold">✓</span>
                      <span className="leading-snug">{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Persistent Search bar form */}
        <form
          onSubmit={handleHeroSearch}
          className="relative z-30 flex flex-col min-[641px]:flex-row min-[641px]:items-center gap-1.5 sm:gap-2 bg-white rounded-2xl min-[641px]:rounded-full p-1.5 max-w-[680px] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.4)]"
          id="heroSearch"
        >
          <div className="flex flex-1 items-center gap-2 pl-3 pr-2 min-w-0">
            <HiMagnifyingGlass className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Job title, keyword, function or Job ID"
              aria-label="Keyword or Job ID"
              className="w-full border-0 font-sans text-sm sm:text-base py-2 sm:py-2.5 outline-none text-[#1A2236] bg-transparent min-w-0 placeholder:text-[#5B6479]"
            />
          </div>

          {/* Custom Country Dropdown (Mobile & Desktop) */}
          <div ref={countryRef} className="relative min-[641px]:w-[210px] shrink-0">
            <button
              type="button"
              onClick={() => setCountryOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={countryOpen}
              aria-label="Filter by country"
              className="flex w-full items-center justify-between gap-2 border-t min-[641px]:border-t-0 min-[641px]:border-l border-[#E9E5DC] py-2 sm:py-2.5 px-3 sm:px-3.5 text-left font-sans text-sm sm:text-[0.95rem] font-semibold text-[#1A2236] transition hover:text-[#D6952F] cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0 truncate">
                <HiMapPin className="h-4 w-4 shrink-0 text-[#D6952F]" />
                <span className="truncate">
                  {activeCountryObj
                    ? `${activeCountryObj.flag} ${activeCountryObj.name}`
                    : selectedCountry || 'All countries'}
                </span>
              </span>
              <HiChevronDown
                className={`h-4 w-4 shrink-0 text-[#5B6479] transition-transform ${
                  countryOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {countryOpen && (
              <div className="absolute left-0 right-0 min-[641px]:left-auto min-[641px]:right-0 top-full z-50 mt-2.5 w-full min-[641px]:w-64 rounded-2xl border border-[#DCE5F2] bg-white p-2 text-[#061B36] shadow-2xl">
                <div className="flex items-center gap-2 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-2.5 py-1.5">
                  <HiMagnifyingGlass className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Search country..."
                    aria-label="Search country"
                    className="w-full bg-transparent text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none"
                  />
                </div>

                <div className="mt-1.5 max-h-56 overflow-y-auto space-y-0.5 pr-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry('');
                      setCountryOpen(false);
                      setCountrySearch('');
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                      !selectedCountry
                        ? 'bg-[#FFF9EC] font-bold text-[#9C6424]'
                        : 'font-medium text-[#061B36] hover:bg-[#F4F8FE]'
                    }`}
                  >
                    <span>All countries</span>
                    {!selectedCountry && <HiCheck className="h-3.5 w-3.5 text-[#D6952F]" />}
                  </button>

                  {filteredCountries.map((c) => {
                    const isSelected = selectedCountry === c.name;
                    const count = countryCounts[c.name];
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => {
                          setSelectedCountry(c.name);
                          setCountryOpen(false);
                          setCountrySearch('');
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#FFF9EC] font-bold text-[#9C6424]'
                            : 'font-medium text-[#061B36] hover:bg-[#F4F8FE]'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span>{c.flag}</span>
                          <span className="truncate">{c.name}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {count ? (
                            <span className="text-[10px] font-semibold text-[#8C9AC0]">
                              {count}
                            </span>
                          ) : null}
                          {isSelected && <HiCheck className="h-3.5 w-3.5 text-[#D6952F]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 border-0 rounded-xl min-[641px]:rounded-full py-2.5 sm:py-3 px-5 sm:px-6 font-bold text-sm sm:text-[0.95rem] leading-none bg-[#D6952F] hover:bg-[#E0A85A] text-[#061B36] hover:shadow-[0_8px_24px_-6px_rgba(200,132,45,0.45)] hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
          >
            Search
          </button>
        </form>

        {/* Hero Stats */}
        <div className="grid grid-cols-3 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-7 mt-5 sm:mt-[28px]">
          <div>
            <b className="block text-xl sm:text-[1.8rem] text-[#86EFAC] font-bold font-sans leading-tight">
              {oppsTotal > 0 ? oppsTotal : '500+'}
            </b>
            <span className="text-[#AEB9D6] text-[11px] sm:text-[0.85rem] leading-tight block">
              live opportunities
            </span>
          </div>
          <div>
            <b className="block text-xl sm:text-[1.8rem] text-[#86EFAC] font-bold font-sans leading-tight">
              {countriesCount > 0 ? countriesCount : '24'}
            </b>
            <span className="text-[#AEB9D6] text-[11px] sm:text-[0.85rem] leading-tight block">
              countries
            </span>
          </div>
          <div>
            <b className="block text-xl sm:text-[1.8rem] text-[#86EFAC] font-bold font-sans leading-tight">
              {citiesCount > 0 ? citiesCount : '60+'}
            </b>
            <span className="text-[#AEB9D6] text-[11px] sm:text-[0.85rem] leading-tight block">
              cities
            </span>
          </div>
        </div>

        {/* Country Pills Row — continuous circular marquee */}
        <div className="mt-4 sm:mt-[22px] overflow-hidden py-1 max-w-full [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]">
          <div className="flex w-max items-center animate-country-marquee">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                aria-hidden={copyIdx === 1}
                className="flex shrink-0 items-center gap-2 pr-2"
              >
                {marqueeCountries.map((c) => {
                  const count = countryCounts[c.name];
                  return (
                    <button
                      key={`${copyIdx}-${c.code}`}
                      type="button"
                      tabIndex={copyIdx === 1 ? -1 : undefined}
                      onClick={() => handleCountryClick(c.name)}
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 bg-[rgba(34,197,94,0.14)] hover:bg-white/[0.18] border border-[rgba(134,239,172,0.55)] text-white rounded-full py-1 px-2.5 sm:py-1.5 sm:px-3 text-xs sm:text-[0.82rem] font-semibold transition-colors cursor-pointer"
                    >
                      <span>{c.flag}</span>
                      <span>{c.name}</span>
                      {count ? <span>· {count}</span> : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* CTA Buttons Row */}
        <div className="mt-5 sm:mt-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-2.5 sm:gap-3">
            <Link
              href={slide.ctaPrimary.href}
              onClick={(e) => {
                if (slide.ctaPrimary.href.startsWith('#')) {
                  e.preventDefault();
                  const target = slide.ctaPrimary.href.replace('#', '');
                  scrollTo(target);
                  window.history.replaceState(null, '', slide.ctaPrimary.href);
                }
              }}
              className="inline-flex items-center justify-center gap-2 border-0 rounded-full py-3 px-6 font-bold text-sm sm:text-[0.95rem] leading-none bg-[#D6952F] hover:bg-[#E0A85A] text-[#061B36] hover:shadow-[0_8px_24px_-6px_rgba(200,132,45,0.45)] hover:-translate-y-0.5 transition-all no-underline cursor-pointer"
            >
              {slide.ctaPrimary.label}
            </Link>

            {slide.ctaSecondary && (
              <Link
                href={slide.ctaSecondary.href}
                onClick={(e) => {
                  const href = slide.ctaSecondary?.href;
                  if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const target = href.replace('#', '');
                    scrollTo(target);
                    window.history.replaceState(null, '', href);
                  }
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full py-3 px-6 font-bold text-sm sm:text-[0.95rem] leading-none bg-transparent hover:bg-white/[0.08] text-white border border-white/30 hover:border-white transition-all no-underline cursor-pointer"
              >
                {slide.ctaSecondary.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
