'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  HiSparkles,
  HiShieldCheck,
  HiOutlineBuildingOffice2,
  HiOutlineBriefcase,
  HiOutlineDocumentText,
  HiOutlineUsers,
} from 'react-icons/hi2';
import Eyebrow from '@/components/marketing/Eyebrow';

export interface VendorHeroSlide {
  id: string;
  topic: string;
  badge: string;
  badgeIcon: React.ReactNode;
  titleLeading: string;
  titleHighlight: string;
  subtitle: string;
  bulletPoints: string[];
  ctaPrimary: {
    label: string;
    targetId: string;
  };
  ctaSecondary: {
    label: string;
    targetId: string;
  };
  image: string;
}

export const VENDOR_HERO_SLIDES: VendorHeroSlide[] = [
  {
    id: 'vendor-overview',
    topic: 'Vendor Empanelment',
    badge: 'Enterprise Supplier Access',
    badgeIcon: <HiOutlineBuildingOffice2 className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Win recruitment empanelment and',
    titleHighlight: 'corporate vendor opportunities.',
    subtitle:
      'Direct gateway for agencies and search firms to discover enterprise empanelment drives and vendor opportunities.',
    bulletPoints: [
      'Verified vendor empanelment notices',
      'Direct procurement & TA contacts',
      'Pre-vetted eligibility & scope',
    ],
    ctaPrimary: {
      label: 'Explore Free Opportunities →',
      targetId: 'free-preview',
    },
    ctaSecondary: {
      label: 'View Access Plans',
      targetId: 'plans',
    },
    image: '/images/new_vault_hero.png',
  },
  {
    id: 'vendor-rfp',
    topic: '	REFS & TENDER OPPORTUNITIES',
    badge: 'Bidding & Tender Pipeline',
    badgeIcon: <HiOutlineDocumentText className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Access high-value RFPs, EOIs and',
    titleHighlight: 'corporate staffing tenders.',
    subtitle:
      'Get early visibility into corporate RFPs, EOIs, and staffing tenders before bidding closes.',
    bulletPoints: [
      'Full tender scopes, budgets & dates',
      'Direct official bidding contacts',
      'IT, Engineering, BFSI & Healthcare',
    ],
    ctaPrimary: {
      label: 'View Tender Pipeline →',
      targetId: 'free-preview',
    },
    ctaSecondary: {
      label: 'Explore Key Areas',
      targetId: 'key-areas',
    },
    image: '/images/vendor_slide_tender_board.jpg',
  },
  {
    id: 'vendor-staffing',
    topic: 'Staffing & Contingent RPO',
    badge: 'Volume Workforce Partnerships',
    badgeIcon: <HiSparkles className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Scale your contingent staffing and',
    titleHighlight: 'managed services portfolio.',
    subtitle:
      'Connect with Fortune 500s and GCCs seeking contingent staffing, MSP, and dedicated RPO partners.',
    bulletPoints: [
      'High-volume staffing requisitions',
      'Contract-to-hire & payroll deals',
      '	Auto-refreshed staffing opportunities',
    ],
    ctaPrimary: {
      label: 'Compare Access Plans →',
      targetId: 'plans',
    },
    ctaSecondary: {
      label: 'Explore Opportunities',
      targetId: 'free-preview',
    },
    image: '/images/refer_earn_hero_bg.jpg',
  },
  {
    id: 'vendor-search',
    topic: '	EXECUTIVE SEARCH',
    badge: 'Leadership & C-Suite Retainers',
    badgeIcon: <HiShieldCheck className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Retained executive search and',
    titleHighlight: 'Executive Leadership Search',
    subtitle:
      'Confidential CXO and board-level search opportunities through our corporate recruitment network across India and global markets.',
    bulletPoints: [
      'Exclusive CXO & VP search briefs',
      'Direct board & CHRO contacts',
      'Zero intermediary fee dilution',
    ],
    ctaPrimary: {
      label: 'Unlock Vendor Access →',
      targetId: 'plans',
    },
    ctaSecondary: {
      label: 'Frequently Asked Questions',
      targetId: 'faq',
    },
    image: '/images/vendor_slide_agency_meeting.jpg',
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

  // When user clicks on hero category tabs, pause for 6s then automatically resume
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

  useEffect(() => {
    return () => {
      if (pauseTimerRef.current) {
        clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  // Keep the active hero tab scrolled into view inside the horizontal tab strip on mobile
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
      className="relative overflow-hidden bg-[#061B36] text-white pt-[90px] pb-[104px] min-[641px]:flex min-[641px]:min-h-[calc(100svh-4rem)] min-[641px]:flex-col min-[641px]:justify-center max-[900px]:pt-10 max-[900px]:pb-14 max-[640px]:pt-6 max-[640px]:pb-10 isolate"
    >
      {/* Background Images Layer with horizontal scroll/slide animation - framed on right side like Home hero */}
      {VENDOR_HERO_SLIDES.map((s, index) => {
        const isActive = index === currentSlideIndex;
        const isPrev =
          index === (currentSlideIndex - 1 + VENDOR_HERO_SLIDES.length) % VENDOR_HERO_SLIDES.length;

        return (
          <div
            key={s.id}
            aria-hidden="true"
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

      {/* Gradient Scrims matching Home Hero: left-anchored navy so the text is 100% readable and image breathes on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[-1] hidden min-[901px]:block"
        style={{
          background:
            'linear-gradient(90deg, #061B36 0%, #061B36 42%, rgba(6,27,54,0.85) 54%, rgba(6,27,54,0.3) 72%, rgba(6,27,54,0) 100%), linear-gradient(0deg, rgba(6,27,54,0.65), rgba(6,27,54,0) 40%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[-1] min-[901px]:hidden block"
        style={{
          background:
            'linear-gradient(90deg, rgba(6,27,54,0.94), rgba(6,27,54,0.75)), linear-gradient(0deg, #061B36, rgba(6,27,54,0) 40%)',
        }}
      />

      {/* Main Container - aligned with Header (max-w-[1320px] px-4 sm:px-5) */}
      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-5">
        {/* Slide Navigation Category Pills (horizontal single-row scroll on mobile, wrap on sm+) */}
        <div
          ref={tabsContainerRef}
          className="relative flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 mb-3.5 sm:mb-4 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {VENDOR_HERO_SLIDES.map((s, idx) => (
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

        {/* Fixed-height Grid Stack matching Home Hero so slides never shift vertical height */}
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

                <p className="text-[#C9D3EA] text-sm sm:text-[1.1rem] leading-[1.55] max-w-[640px] mt-2.5 sm:mt-[16px] mb-4 sm:mb-[18px]">
                  {s.subtitle}
                </p>

                {/* Quick bullet highlights (hidden on compact mobile to match Home hero above-the-fold framing) */}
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

        {/* Live Opportunities Counter (styled to match Home Hero emerald stat metric) */}
        {!loading && publishedCount > 0 && (
          <div className="mt-1 sm:mt-2 mb-5 sm:mb-6 flex items-baseline gap-2">
            <b className="text-xl sm:text-[1.7rem] text-[#86EFAC] font-bold font-sans leading-tight">
              {publishedCount}
            </b>
            <span className="text-[#AEB9D6] text-xs sm:text-[0.85rem] leading-tight">
              active vendor {publishedCount === 1 ? 'opportunity' : 'opportunities'} listed
            </span>
          </div>
        )}

        {/* Action Buttons Row — stacked full-width pill CTAs on mobile matching Home hero */}
        <div className="flex w-full sm:w-auto flex-col sm:flex-row gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => scrollToId(slide.ctaPrimary.targetId)}
            className="inline-flex items-center justify-center gap-2 border-0 rounded-full py-3 px-6 font-bold text-sm sm:text-[0.95rem] leading-none bg-[#D6952F] hover:bg-[#E0A85A] text-[#061B36] hover:shadow-[0_8px_24px_-6px_rgba(200,132,45,0.45)] hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            {slide.ctaPrimary.label}
          </button>
          <button
            type="button"
            onClick={() => scrollToId(slide.ctaSecondary.targetId)}
            className="inline-flex items-center justify-center gap-2 rounded-full py-3 px-6 font-bold text-sm sm:text-[0.95rem] leading-none bg-transparent hover:bg-white/[0.08] text-white border border-white/30 hover:border-white transition-all cursor-pointer"
          >
            {slide.ctaSecondary.label}
          </button>
        </div>
      </div>
    </section>
  );
}
