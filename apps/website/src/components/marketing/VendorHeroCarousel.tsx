'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  HiArrowRight,
  HiChevronLeft,
  HiChevronRight,
  HiOutlineBuildingOffice2,
  HiOutlineDocumentText,
  HiShieldCheck,
  HiSparkles,
} from 'react-icons/hi2';
import { PRIMARY_PILL_ARROW_CLASS, PRIMARY_PILL_CTA_CLASS } from './SectionCta';

export interface VendorHeroSlide {
  id: string;
  topic: string;
  eyebrowType?: 'line' | 'pill' | 'left-bar';
  badge: string;
  badgeIcon: React.ReactNode;
  titleLeading: string;
  titleHighlight: string;
  titleStackHighlight?: boolean;
  subtitle: string;
  ctaPrimary: {
    label: string;
    targetId: string;
  };
  ctaSecondary: {
    label: string;
    targetId: string;
  };
  frameVariant: 'diagonal' | 'curve' | 'feather';
  image: string;
  imagePosition?: string;
}

export const VENDOR_HERO_SLIDES: VendorHeroSlide[] = [
  {
    id: 'vendor-overview',
    topic: 'Vendor Empanelment',
    eyebrowType: 'line',
    badge: 'Enterprise Supplier Access',
    badgeIcon: <HiOutlineBuildingOffice2 className="w-4 h-4 text-[#C8842D]" />,
    titleLeading: 'Win recruitment empanelment and',
    titleHighlight: 'corporate vendor mandates.',
    titleStackHighlight: false,
    subtitle:
      'Direct gateway for agencies and search firms to discover verified enterprise empanelment drives and vendor opportunities.',
    ctaPrimary: {
      label: 'Explore Free Opportunities',
      targetId: 'free-preview',
    },
    ctaSecondary: {
      label: 'View Access Plans',
      targetId: 'plans',
    },
    frameVariant: 'diagonal',
    image: '/images/vendor_slide_rfp.jpg',
    imagePosition: 'center center',
  },
  {
    id: 'vendor-rfp',
    topic: 'RFPs & Tender Opportunities',
    eyebrowType: 'left-bar',
    badge: 'Bidding & Tender Pipeline',
    badgeIcon: <HiOutlineDocumentText className="w-4 h-4 text-[#C8842D]" />,
    titleLeading: 'Access high-value RFPs, EOIs and',
    titleHighlight: 'corporate staffing tenders.',
    titleStackHighlight: false,
    subtitle:
      'Get early visibility into corporate RFPs, EOIs, and staffing tenders before bidding windows close.',
    ctaPrimary: {
      label: 'View Tender Pipeline',
      targetId: 'free-preview',
    },
    ctaSecondary: {
      label: 'Explore Key Areas',
      targetId: 'categories',
    },
    frameVariant: 'curve',
    image: '/images/vendor_slide_tender_board.jpg',
    imagePosition: 'center center',
  },
  {
    id: 'vendor-staffing',
    topic: 'Staffing & Contingent RPO',
    eyebrowType: 'line',
    badge: 'Volume Workforce Partnerships',
    badgeIcon: <HiSparkles className="w-4 h-4 text-[#C8842D]" />,
    titleLeading: 'Scale your contingent staffing and',
    titleHighlight: 'managed RPO portfolio.',
    titleStackHighlight: true,
    subtitle:
      'Connect directly with Fortune 500s and GCCs seeking contingent staffing, MSP, and dedicated RPO partners.',
    ctaPrimary: {
      label: 'Compare Access Plans',
      targetId: 'plans',
    },
    ctaSecondary: {
      label: 'Explore Opportunities',
      targetId: 'free-preview',
    },
    frameVariant: 'feather',
    image: '/images/vendor_slide_staffing.jpg',
    imagePosition: 'center 35%',
  },
  {
    id: 'vendor-search',
    topic: 'Executive Search',
    eyebrowType: 'pill',
    badge: 'Leadership & C-Suite Retainers',
    badgeIcon: <HiShieldCheck className="w-4 h-4 text-[#C8842D]" />,
    titleLeading: 'Retained executive search and',
    titleHighlight: 'CXO leadership mandates.',
    titleStackHighlight: true,
    subtitle:
      'Confidential CXO and board-level search opportunities across corporate recruitment desks with zero intermediary fee dilution.',
    ctaPrimary: {
      label: 'Unlock Vendor Access',
      targetId: 'plans',
    },
    ctaSecondary: {
      label: 'Frequently Asked Questions',
      targetId: 'faq',
    },
    frameVariant: 'feather',
    image: '/images/vendor_slide_search.jpg',
    imagePosition: 'center 25%',
  },
];

interface VendorHeroCarouselProps {
  publishedCount: number;
  loading: boolean;
  scrollToId: (id: string) => void;
}

export default function VendorHeroCarousel({
  publishedCount,
  loading,
  scrollToId,
}: VendorHeroCarouselProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pauseTimerRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev + 1) % VENDOR_HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlideIndex(
      (prev) => (prev - 1 + VENDOR_HERO_SLIDES.length) % VENDOR_HERO_SLIDES.length,
    );
  }, []);

  const pauseTemporarily = useCallback(() => {
    setIsPaused(true);
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 6500);
  }, []);

  const handleTabClick = (idx: number) => {
    setCurrentSlideIndex(idx);
    pauseTemporarily();
  };

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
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

  const slide = VENDOR_HERO_SLIDES[currentSlideIndex];

  return (
    <section
      id="home"
      aria-label="Recruitment Vendor Hero Carousel"
      className="relative overflow-hidden bg-[#FDFCF9] text-[#061B36] dark:bg-[#061B36] dark:text-white pt-6 pb-8 sm:pt-9 sm:pb-10 lg:pt-10 lg:pb-12 min-[1024px]:min-h-[600px] min-[1024px]:flex min-[1024px]:flex-col min-[1024px]:justify-center isolate"
    >
      {/* Light Warm Ivory Background Canvas + Framed Architectural Vendor Photo on Right */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {VENDOR_HERO_SLIDES.map((s, index) => {
          const isActive = index === currentSlideIndex;
          const isPrev =
            index ===
            (currentSlideIndex - 1 + VENDOR_HERO_SLIDES.length) % VENDOR_HERO_SLIDES.length;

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

        {/* Slide-specific Light/Dark Scrim & Architectural Framing */}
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

      {/* Left / Right Circular Carousel Arrows (matching Home Hero) */}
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
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-5">
        {/* Slide Navigation Category Tabs */}
        <div
          ref={tabsContainerRef}
          className="relative flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 mb-4 sm:mb-5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {VENDOR_HERO_SLIDES.map((s, idx) => (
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
          {VENDOR_HERO_SLIDES.map((s, idx) => {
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
                {s.eyebrowType === 'line' && (
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="h-[2.5px] w-6 rounded-full bg-[#D6952F]" />
                    <span className="text-[11px] font-bold tracking-[0.15em] uppercase text-[#1A2236] dark:text-[#F0C27B]">
                      {s.badge}
                    </span>
                  </div>
                )}

                {s.eyebrowType === 'pill' && (
                  <div className="mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/55 bg-white/95 px-3 py-1 text-[10.5px] font-bold tracking-[0.13em] uppercase text-[#061B36] shadow-2xs dark:bg-[#0C1E38] dark:text-[#F0C27B]">
                      {s.badgeIcon}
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
                  <h1 className="font-bold tracking-[-0.025em] leading-[1.12] text-[1.95rem] sm:text-[clamp(2.2rem,4.3vw,3.35rem)] text-[#061B36] dark:text-white">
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
                <p className="mt-3 sm:mt-3.5 text-sm sm:text-[1.1rem] leading-[1.5] text-[#475569] dark:text-[#C9D3EA] max-w-[600px]">
                  {s.subtitle}
                </p>

                {/* Primary + Secondary CTA Buttons */}
                <div className="mt-5 sm:mt-6 mb-5 sm:mb-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToId(s.ctaPrimary.targetId)}
                    className={PRIMARY_PILL_CTA_CLASS}
                  >
                    <span>{s.ctaPrimary.label}</span>
                    <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToId(s.ctaSecondary.targetId)}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D9C7A3] bg-white/90 px-6 py-3 text-sm font-semibold text-[#061B36] shadow-xs transition hover:border-[#C8943E] hover:bg-white dark:border-white/25 dark:bg-white/10 dark:text-white dark:hover:border-white cursor-pointer"
                  >
                    <span>{s.ctaSecondary.label}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Opportunities Metric Badge (matches Home Hero clean editorial stat) */}
        {!loading && publishedCount > 0 && (
          <div className="inline-flex items-center gap-3 rounded-2xl border border-[#EAE1CF] bg-white/95 px-4 py-2.5 shadow-xs dark:border-[#1E3557] dark:bg-[#0B203B]/90">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBF0DC] text-[#B37C24] dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
              <HiOutlineBriefcaseFallback />
            </span>
            <div className="leading-tight">
              <b className="block text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white">
                {publishedCount}+
              </b>
              <span className="text-[11px] font-medium text-[#5B6479] dark:text-[#AEB9D6]">
                active vendor {publishedCount === 1 ? 'opportunity' : 'opportunities'} listed
              </span>
            </div>
          </div>
        )}

        {/* Pagination Dots */}
        <div className="mt-5 flex items-center justify-center gap-2">
          {VENDOR_HERO_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleTabClick(idx)}
              aria-label={`Go to slide ${idx + 1}: ${s.topic}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentSlideIndex
                  ? 'w-7 bg-[#C8943E]'
                  : 'w-2 bg-[#061B36]/20 hover:bg-[#061B36]/40 dark:bg-white/25 dark:hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function HiOutlineBriefcaseFallback() {
  return (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-1.309 0-2.584-.104-3.827-.304a2.18 2.18 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0"
      />
    </svg>
  );
}
