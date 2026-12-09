'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  HiSparkles,
  HiMapPin,
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight,
  HiCheck,
  HiMagnifyingGlass,
  HiArrowRight,
  HiOutlineBriefcase,
  HiOutlineGlobeAlt,
  HiOutlineBuildingOffice2,
} from 'react-icons/hi2';

export interface HeroSlide {
  id: string;
  topic: string;
  eyebrowType?: 'line' | 'pill' | 'left-bar';
  badge?: string;
  titleLeading: string;
  titleHighlight?: string;
  titleStackHighlight?: boolean;
  subtitle: string;
  ctaPrimary: {
    label: string;
    href: string;
  };
  frameVariant: 'diagonal' | 'curve' | 'feather';
  image: string;
  imagePosition?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'global-overview',
    topic: 'Global Overview',
    eyebrowType: 'line',
    badge: 'CAREER OPPORTUNITIES',
    titleLeading: 'Discover. Connect.',
    titleHighlight: 'Apply.',
    titleStackHighlight: false,
    subtitle: 'Find the right opportunity through the right people.',
    ctaPrimary: {
      label: 'Explore Free Preview',
      href: '#free-preview',
    },
    frameVariant: 'diagonal',
    image: '/images/hero_design_dubai.jpg',
    imagePosition: 'center center',
  },
  {
    id: 'how-it-works',
    topic: 'How It Works',
    eyebrowType: 'left-bar',
    titleLeading: 'Not every opportunity reaches the usual job portals.',
    subtitle: 'Curated opportunities. Real connections.',
    ctaPrimary: {
      label: 'Explore Free Preview',
      href: '#free-preview',
    },
    frameVariant: 'curve',
    image: '/images/hero_design_dubai.jpg',
    imagePosition: 'center center',
  },
  {
    id: 'core-features',
    topic: 'Platform Features',
    titleLeading: 'The power of networks.',
    titleHighlight: 'The value of connections.',
    titleStackHighlight: true,
    subtitle: 'Opportunities through recruiters, hiring managers and consultants.',
    ctaPrimary: {
      label: 'Explore Free Preview',
      href: '#free-preview',
    },
    frameVariant: 'feather',
    image: '/images/hero_slide_benefits.jpg',
    imagePosition: '65% 25%',
  },
  {
    id: 'candidate-benefits',
    topic: 'Candidate Benefits',
    eyebrowType: 'pill',
    badge: 'CAREER INTELLIGENCE',
    titleLeading: 'Smarter tools.',
    titleHighlight: 'Better career decisions.',
    titleStackHighlight: true,
    subtitle: 'Navigate opportunities with clarity and confidence.',
    ctaPrimary: {
      label: 'Explore Free Preview',
      href: '#free-preview',
    },
    frameVariant: 'feather',
    image: '/images/hero_slide_features.jpg',
    imagePosition: 'center 30%',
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
  const pauseTimerRef = useRef<NodeJS.Timeout | null>(null);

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

  const pauseTemporarily = useCallback(() => {
    setIsPaused(true);
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
    }
    pauseTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 6000);
  }, []);

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  // When user clicks on hero tabs, arrows, or dots, pause for 6s then resume auto-rotation
  const handleTabClick = (idx: number) => {
    setCurrentSlideIndex(idx);
    pauseTemporarily();
  };

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const container = tabsContainerRef.current;
    const activeTab = tabRefs.current[currentSlideIndex];
    if (!container || !activeTab) return;
    if (container.scrollWidth <= container.clientWidth) return;

    const targetLeft = activeTab.offsetLeft - container.clientWidth / 2 + activeTab.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [currentSlideIndex]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const slide = HERO_SLIDES[currentSlideIndex];

  return (
    <section
      id="home"
      aria-label="Hero Carousel"
      className="relative bg-[#FAF9F5] dark:bg-[#061B36] text-[#061B36] dark:text-white pt-6 pb-8 sm:pt-9 sm:pb-10 lg:pt-11 lg:pb-12 border-b border-[#E9E5DC]/80 dark:border-[#1E3557] isolate"
    >
      {/* Clipped Background Artwork, Subtle World Dots & Geometric Gold Dividers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden z-[-1]"
      >
        {/* Subtle world-dot ambient pattern on bottom-left */}
        <div className="absolute bottom-0 left-0 h-56 w-80 opacity-[0.35] dark:opacity-[0.12] [background-image:radial-gradient(#C8C0B0_1.2px,transparent_1.2px)] [background-size:10px_10px] [mask-image:radial-gradient(ellipse_at_bottom_left,black_15%,transparent_75%)]" />

        {/* Slide Images on Right Side */}
        {HERO_SLIDES.map((s, index) => {
          const isActive = index === currentSlideIndex;
          const isPrev =
            index === (currentSlideIndex - 1 + HERO_SLIDES.length) % HERO_SLIDES.length;

          return (
            <div
              key={`${s.id}-bg-${index}`}
              className={`pointer-events-none absolute top-0 right-0 bottom-0 w-[62%] max-[900px]:w-full z-[-2] bg-cover bg-no-repeat transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                isActive
                  ? 'opacity-100 translate-x-0 scale-100'
                  : isPrev
                    ? 'opacity-0 -translate-x-12 scale-105'
                    : 'opacity-0 translate-x-12 scale-95'
              }`}
              style={{
                backgroundImage: `url(${s.image})`,
                backgroundPosition: s.imagePosition || 'center center',
              }}
            />
          );
        })}

        {/* Slide-specific Light/Dark Scrim & Architectural Diagonal/Curved Gold Edge */}
        {slide.frameVariant === 'diagonal' && (
          <div className="hidden min-[901px]:block absolute inset-0 z-[-1]">
            <div
              className="absolute inset-0 dark:hidden"
              style={{
                background:
                  'linear-gradient(108deg, #FFFFFF 0%, #FAF9F5 49%, rgba(250,249,245,0.92) 55%, rgba(250,249,245,0) 68%)',
              }}
            />
            <div
              className="hidden dark:block absolute inset-0"
              style={{
                background:
                  'linear-gradient(108deg, #061B36 0%, #061B36 49%, rgba(6,27,54,0.88) 55%, rgba(6,27,54,0) 68%)',
              }}
            />
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 1440 640"
              preserveAspectRatio="none"
            >
              <line
                x1="980"
                y1="0"
                x2="780"
                y2="640"
                stroke="#DFAA3E"
                strokeWidth="4"
                strokeOpacity="0.85"
              />
            </svg>
          </div>
        )}

        {slide.frameVariant === 'curve' && (
          <div className="hidden min-[901px]:block absolute inset-0 z-[-1]">
            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 1440 640"
              preserveAspectRatio="none"
            >
              <path
                d="M0,0 L1055,0 C900,190 830,410 735,640 L0,640 Z"
                className="fill-[#FAF9F5] dark:fill-[#061B36]"
              />
              <path
                d="M1055,0 C900,190 830,410 735,640"
                fill="none"
                stroke="#DFAA3E"
                strokeWidth="3.5"
                strokeOpacity="0.9"
              />
            </svg>
          </div>
        )}

        {slide.frameVariant === 'feather' && (
          <div className="hidden min-[901px]:block absolute inset-0 z-[-1]">
            <div
              className="absolute inset-0 dark:hidden"
              style={{
                background:
                  'linear-gradient(90deg, #FFFFFF 0%, #FAF9F5 46%, rgba(250,249,245,0.92) 56%, rgba(250,249,245,0.28) 74%, rgba(250,249,245,0) 92%), linear-gradient(0deg, rgba(250,249,245,0.92) 0%, rgba(250,249,245,0) 24%)',
              }}
            />
            <div
              className="hidden dark:block absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #061B36 0%, #061B36 46%, rgba(6,27,54,0.88) 56%, rgba(6,27,54,0.3) 74%, rgba(6,27,54,0) 92%), linear-gradient(0deg, rgba(6,27,54,0.8) 0%, rgba(6,27,54,0) 24%)',
              }}
            />
          </div>
        )}

        {/* Mobile / Tablet Scrim */}
        <div
          className="min-[901px]:hidden absolute inset-0 z-[-1] dark:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.93) 0%, rgba(250,249,245,0.88) 55%, rgba(250,249,245,0.96) 100%)',
          }}
        />
        <div
          className="hidden max-[900px]:dark:block absolute inset-0 z-[-1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(6,27,54,0.94) 0%, rgba(6,27,54,0.86) 55%, rgba(6,27,54,0.96) 100%)',
          }}
        />
      </div>

      {/* Left / Right Circular Carousel Arrows (matching Reference Design) */}
      <button
        type="button"
        onClick={() => {
          prevSlide();
          pauseTemporarily();
        }}
        aria-label="Previous hero slide"
        className="hidden min-[1024px]:flex absolute left-3 xl:left-5 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full border border-[#E5E0D5] bg-white/95 text-[#061B36] shadow-md transition hover:border-[#D6952F] hover:text-[#D6952F] dark:border-[#1E3557] dark:bg-[#0B203B]/95 dark:text-white cursor-pointer"
      >
        <HiChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        onClick={() => {
          nextSlide();
          pauseTemporarily();
        }}
        aria-label="Next hero slide"
        className="hidden min-[1024px]:flex absolute right-3 xl:right-5 top-1/2 -translate-y-1/2 z-30 h-10 w-10 items-center justify-center rounded-full border border-[#E5E0D5] bg-white/95 text-[#061B36] shadow-md transition hover:border-[#D6952F] hover:text-[#D6952F] dark:border-[#1E3557] dark:bg-[#0B203B]/95 dark:text-white cursor-pointer"
      >
        <HiChevronRight className="h-5 w-5" />
      </button>

      {/* Main Content Container */}
      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-5">
        {/* Preserved Slide Navigation Category Tabs */}
        <div
          ref={tabsContainerRef}
          className="relative flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 mb-4 sm:mb-5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => handleTabClick(idx)}
              className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 py-1.5 rounded-full text-[10.5px] sm:text-[0.72rem] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                idx === currentSlideIndex
                  ? 'bg-[#D6952F] text-[#061B36] shadow-[0_4px_12px_rgba(214,149,47,0.3)]'
                  : 'bg-[#061B36]/[0.05] hover:bg-[#061B36]/[0.1] text-[#475569] border border-[#E5E0D3] dark:bg-white/10 dark:hover:bg-white/20 dark:text-[#C9D3EA] dark:border-white/10'
              }`}
            >
              <span>{s.topic}</span>
            </button>
          ))}
        </div>

        {/* Fixed-height Grid Stack of All 4 Reference Hero Slides */}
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
                {/* Eyebrow Indicator (Line or Pill depending on Slide Design) */}
                {s.eyebrowType === 'line' && s.badge && (
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="h-[2.5px] w-6 rounded-full bg-[#D6952F]" />
                    <span className="text-[11px] font-bold tracking-[0.15em] uppercase text-[#1A2236] dark:text-[#F0C27B]">
                      {s.badge}
                    </span>
                  </div>
                )}

                {s.eyebrowType === 'pill' && s.badge && (
                  <div className="mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/55 bg-white/95 px-3 py-1 text-[10.5px] font-bold tracking-[0.13em] uppercase text-[#061B36] shadow-2xs dark:bg-[#0C1E38] dark:text-[#F0C27B]">
                      <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
                      <span>{s.badge}</span>
                    </span>
                  </div>
                )}

                {/* Headline */}
                <div
                  className={
                    s.eyebrowType === 'left-bar'
                      ? 'border-l-[3px] border-[#D6952F] pl-4 max-w-[680px]'
                      : 'max-w-[760px]'
                  }
                >
                  <h1 className="font-bold tracking-[-0.025em] leading-[1.12] text-[1.95rem] sm:text-[clamp(2.3rem,4.4vw,3.45rem)] text-[#061B36] dark:text-white">
                    {s.titleLeading}
                    {s.titleHighlight &&
                      (s.titleStackHighlight ? (
                        <span className="block text-[#C8842D] dark:text-[#F0C27B]">
                          {s.titleHighlight}
                        </span>
                      ) : (
                        <>
                          {' '}
                          <em className="not-italic text-[#C8842D] dark:text-[#F0C27B]">
                            {s.titleHighlight}
                          </em>
                        </>
                      ))}
                  </h1>
                </div>

                {/* Subtitle */}
                <p className="mt-3 sm:mt-3.5 text-sm sm:text-[1.12rem] leading-[1.5] text-[#475569] dark:text-[#C9D3EA] max-w-[600px]">
                  {s.subtitle}
                </p>

                {/* Primary CTA Pill directly beneath subtitle (per Reference Images) */}
                <div className="mt-5 sm:mt-6 mb-5 sm:mb-6">
                  <Link
                    href={s.ctaPrimary.href}
                    onClick={(e) => {
                      if (s.ctaPrimary.href.startsWith('#')) {
                        e.preventDefault();
                        const target = s.ctaPrimary.href.replace('#', '');
                        scrollTo(target);
                        window.history.replaceState(null, '', s.ctaPrimary.href);
                      }
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#E1AA3B] hover:bg-[#D6952F] px-6 py-3 text-sm sm:text-[0.95rem] font-bold text-[#061B36] shadow-[0_10px_22px_-8px_rgba(214,149,47,0.65)] hover:-translate-y-0.5 transition-all no-underline cursor-pointer"
                  >
                    <span>{s.ctaPrimary.label}</span>
                    <HiArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean White Pill Search Bar (per Reference Images, with Country Filter Dropdown Preserved) */}
        <form
          onSubmit={handleHeroSearch}
          className="relative z-30 flex flex-col min-[641px]:flex-row min-[641px]:items-center gap-1.5 sm:gap-2 bg-white border border-[#E5E0D5] rounded-2xl min-[641px]:rounded-full p-1.5 max-w-[780px] shadow-[0_16px_36px_-14px_rgba(6,27,54,0.16)] dark:border-[#1E3557] dark:bg-[#0B1E38]"
          id="heroSearch"
        >
          <div className="flex flex-1 items-center gap-2.5 pl-3.5 pr-2 min-w-0">
            <HiMagnifyingGlass className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search opportunities by role, keyword or location"
              aria-label="Search opportunities by role, keyword or location"
              className="w-full border-0 font-sans text-sm sm:text-[0.95rem] py-2 sm:py-2.5 outline-none text-[#1A2236] dark:text-white bg-transparent min-w-0 placeholder:text-[#64748B] dark:placeholder:text-slate-400"
            />
          </div>

          {/* Custom Country Dropdown (Preserved) */}
          <div ref={countryRef} className="relative min-[641px]:w-[205px] shrink-0">
            <button
              type="button"
              onClick={() => setCountryOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={countryOpen}
              aria-label="Filter by country"
              className="flex w-full items-center justify-between gap-2 border-t min-[641px]:border-t-0 min-[641px]:border-l border-[#E9E5DC] dark:border-[#1E3557] py-2 sm:py-2.5 px-3 sm:px-3.5 text-left font-sans text-sm font-semibold text-[#1A2236] dark:text-white transition hover:text-[#C8842D] cursor-pointer"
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
                className={`h-4 w-4 shrink-0 text-[#5B6479] dark:text-slate-400 transition-transform ${
                  countryOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {countryOpen && (
              <div className="absolute left-0 right-0 min-[641px]:left-auto min-[641px]:right-0 top-full z-50 mt-2.5 w-full min-[641px]:w-64 rounded-2xl border border-[#DCE5F2] dark:border-[#1E3557] bg-white dark:bg-[#0B1E38] p-2 text-[#061B36] dark:text-white shadow-2xl">
                <div className="flex items-center gap-2 rounded-xl border border-[#E9E5DC] dark:border-[#1E3557] bg-[#FAF8F5] dark:bg-[#08172E] px-2.5 py-1.5">
                  <HiMagnifyingGlass className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Search country..."
                    aria-label="Search country"
                    className="w-full bg-transparent text-xs font-medium text-[#061B36] dark:text-white placeholder-[#8C9AC0] focus:outline-none"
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
                        ? 'bg-[#FFF9EC] font-bold text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                        : 'font-medium text-[#061B36] dark:text-slate-200 hover:bg-[#F4F8FE] dark:hover:bg-[#122645]'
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
                            ? 'bg-[#FFF9EC] font-bold text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                            : 'font-medium text-[#061B36] dark:text-slate-200 hover:bg-[#F4F8FE] dark:hover:bg-[#122645]'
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
            className="inline-flex items-center justify-center gap-2 border-0 rounded-xl min-[641px]:rounded-full py-2.5 sm:py-3 px-6 sm:px-8 font-bold text-sm sm:text-[0.95rem] leading-none bg-[#061B36] hover:bg-[#0D2B52] text-white dark:bg-[#D6952F] dark:text-[#061B36] dark:hover:bg-[#E0A85A] transition-all cursor-pointer shrink-0"
          >
            Search
          </button>
        </form>

        {/* Hero Metrics Strip with Gold Outline Icons (per Reference Images) */}
        <div className="mt-6 sm:mt-7 flex flex-wrap items-center gap-5 sm:gap-9 max-w-[780px]">
          <div className="flex items-center gap-3">
            <HiOutlineBriefcase className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-[#D6952F] stroke-[1.6]" />
            <div>
              <b className="block text-lg sm:text-[1.45rem] font-extrabold text-[#061B36] dark:text-white leading-tight">
                {oppsTotal > 0 ? `${oppsTotal.toLocaleString()}+` : '2,500+'}
              </b>
              <span className="block text-xs sm:text-[0.82rem] font-medium text-[#64748B] dark:text-[#AEB9D6]">
                Opportunities
              </span>
            </div>
          </div>

          <span
            className="hidden sm:block h-9 w-px bg-[#DFDBD0] dark:bg-white/15"
            aria-hidden="true"
          />

          <div className="flex items-center gap-3">
            <HiOutlineGlobeAlt className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-[#D6952F] stroke-[1.6]" />
            <div>
              <b className="block text-lg sm:text-[1.45rem] font-extrabold text-[#061B36] dark:text-white leading-tight">
                {countriesCount > 0 ? `${countriesCount}+` : '45+'}
              </b>
              <span className="block text-xs sm:text-[0.82rem] font-medium text-[#64748B] dark:text-[#AEB9D6]">
                Countries
              </span>
            </div>
          </div>

          <span
            className="hidden sm:block h-9 w-px bg-[#DFDBD0] dark:bg-white/15"
            aria-hidden="true"
          />

          <div className="flex items-center gap-3">
            <HiOutlineBuildingOffice2 className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-[#D6952F] stroke-[1.6]" />
            <div>
              <b className="block text-lg sm:text-[1.45rem] font-extrabold text-[#061B36] dark:text-white leading-tight">
                {citiesCount > 0 ? `${citiesCount}+` : '150+'}
              </b>
              <span className="block text-xs sm:text-[0.82rem] font-medium text-[#64748B] dark:text-[#AEB9D6]">
                Cities
              </span>
            </div>
          </div>
        </div>

        {/* Preserved Country Pills Carousel — continuous circular marquee */}
        <div className="mt-5 sm:mt-6 overflow-hidden py-1 max-w-full [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]">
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
                      className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[#E2D9C5] bg-white/90 hover:border-[#D6952F] hover:bg-[#FFF9EC] text-[#061B36] dark:bg-[rgba(34,197,94,0.14)] dark:hover:bg-white/[0.18] dark:border-[rgba(134,239,172,0.55)] dark:text-white py-1 px-2.5 sm:py-1.5 sm:px-3 text-xs sm:text-[0.82rem] font-semibold shadow-2xs transition-colors cursor-pointer"
                    >
                      <span>{c.flag}</span>
                      <span>{c.name}</span>
                      {count ? (
                        <span className="text-[#9C6424] dark:text-[#F0C27B]">· {count}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Carousel Pagination Dots (matching Reference Images) */}
        <div
          className="mt-5 flex items-center justify-center gap-2.5"
          role="tablist"
          aria-label="Hero slides"
        >
          {HERO_SLIDES.map((s, idx) => {
            const active = idx === currentSlideIndex;
            return (
              <button
                key={`${s.id}-dot`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show slide ${idx + 1}: ${s.topic}`}
                onClick={() => handleTabClick(idx)}
                className={`h-2.5 w-2.5 rounded-full transition-all cursor-pointer ${
                  active
                    ? 'bg-[#D6952F] scale-110 ring-2 ring-[#D6952F]/25'
                    : 'border border-[#64748B]/70 bg-white/80 hover:border-[#D6952F] dark:bg-transparent dark:border-white/50'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
