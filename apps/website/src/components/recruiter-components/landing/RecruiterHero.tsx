'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  HiBolt,
  HiCheckBadge,
  HiGlobeAlt,
  HiOutlineBriefcase,
  HiOutlineBuildingOffice2,
  HiShieldCheck,
  HiSparkles,
} from 'react-icons/hi2';
import { RecruiterLoginCard } from './RecruiterLoginCard';

interface RecruiterHeroProps {
  onStartPosting: () => void;
  onExploreCountries: () => void;
}

type HeroSectionAction = 'workflow' | 'offers' | 'countries' | 'free' | 'faqs';

interface RecruiterSlide {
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
    action: HeroSectionAction;
  };
  ctaSecondary: {
    label: string;
    action: HeroSectionAction;
  };
  image: string;
}

const RECRUITER_SLIDES: RecruiterSlide[] = [
  {
    id: 'free-vault-posting',
    topic: 'Free Vault Posting',
    badge: 'Verified Recruiter & Employer Desk',
    badgeIcon: <HiOutlineBriefcase className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Post jobs for free.',
    titleHighlight: 'Reach vetted vault talent directly.',
    subtitle:
      'Publish open roles straight into segmented Opportunity Vaults, bypass mass-apply noise, and connect directly with qualified professionals across 24+ countries.',
    bulletPoints: [
      'Zero subscription plans required',
      '6 seniority & regional talent vaults',
      '0% commission on every hire',
    ],
    ctaPrimary: {
      label: 'Start Posting Free →',
      action: 'workflow',
    },
    ctaSecondary: {
      label: 'See What We Offer',
      action: 'offers',
    },
    image:
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'instant-email-alerts',
    topic: 'Instant Subscriber Alerts',
    badge: 'Automated Vault Email Dispatch',
    badgeIcon: <HiBolt className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Every published role triggers',
    titleHighlight: 'instant vault subscriber emails.',
    subtitle:
      'When your job goes live inside a matching Opportunity Vault, active subscribed candidates receive curated email alerts — bringing focused responses within hours.',
    bulletPoints: [
      'Automatic email alerts to vault subscribers',
      'Direct inbox or private ATS link delivery',
      'Optional stealth masking for confidential roles',
    ],
    ctaPrimary: {
      label: 'How Job Posting Works →',
      action: 'workflow',
    },
    ctaSecondary: {
      label: 'Explore FAQs',
      action: 'faqs',
    },
    image:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'global-hiring-corridors',
    topic: 'Global Corridors',
    badge: 'UAE · UK · India · APAC · US & Remote',
    badgeIcon: <HiGlobeAlt className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'Hire specialist & leadership',
    titleHighlight: 'talent across key global hubs.',
    subtitle:
      'Reach pre-screened professionals relocating or working locally in Dubai DIFC, London, Riyadh, Singapore, New York, Mumbai, Bengaluru, and remote worldwide.',
    bulletPoints: [
      'Dedicated UAE, GCC & UK executive pools',
      'Pre-vetted notice & relocation readiness',
      'AI match insights help right-fit talent apply',
    ],
    ctaPrimary: {
      label: 'Countries We Cover →',
      action: 'countries',
    },
    ctaSecondary: {
      label: 'View Free Posting Model',
      action: 'free',
    },
    image:
      'https://images.unsplash.com/photo-1515260268569-9271009adfdb?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: 'no-subscription-model',
    topic: 'Zero Subscription',
    badge: 'Free Forever For Hiring Teams',
    badgeIcon: <HiShieldCheck className="w-4 h-4 text-[#F0C27B]" />,
    titleLeading: 'No employer subscriptions.',
    titleHighlight: 'Pay ₹0 to publish & hire.',
    subtitle:
      'Candidates subscribe for curated vault access — so verified corporate recruiters and agencies never face per-post charges, paywalls, or renewal fees.',
    bulletPoints: [
      'Unlimited listings with zero card details',
      'Full candidate communication ownership',
      'Looking for agency tenders? Visit RVA',
    ],
    ctaPrimary: {
      label: 'See Zero-Subscription Model →',
      action: 'workflow',
    },
    ctaSecondary: {
      label: 'No Subscription Details',
      action: 'free',
    },
    image:
      'https://images.unsplash.com/photo-1571867424488-4565932edb41?auto=format&fit=crop&w=1400&q=85',
  },
];

const CORRIDOR_MARQUEE = [
  'United Arab Emirates',
  'United Kingdom',
  'Singapore',
  'United States',
  'Saudi Arabia',
  'India',
  'Germany',
  'Canada',
  'Remote Global',
];

const TRUST_FEATURES = [
  { icon: HiOutlineBuildingOffice2, label: 'Targeted Seniority Vaults' },
  { icon: HiCheckBadge, label: 'Verified Hiring Desks' },
  { icon: HiBolt, label: 'Auto Vault Email Alerts' },
  { icon: HiSparkles, label: 'No Subscription Needed' },
];

export function RecruiterHero({ onStartPosting, onExploreCountries }: RecruiterHeroProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const tabsContainerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pauseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const nextSlide = useCallback(() => {
    setCurrentSlideIndex((prev) => (prev + 1) % RECRUITER_SLIDES.length);
  }, []);

  const handleTabClick = (idx: number) => {
    setCurrentSlideIndex(idx);
    setIsPaused(true);
    if (pauseTimerRef.current) clearTimeout(pauseTimerRef.current);
    pauseTimerRef.current = setTimeout(() => {
      setIsPaused(false);
    }, 6000);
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

    const targetLeft =
      activeTab.offsetLeft - container.clientWidth / 2 + activeTab.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [currentSlideIndex]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, 6000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const scrollToTarget = (action: 'workflow' | 'offers' | 'countries' | 'free' | 'faqs') => {
    if (action === 'workflow') {
      onStartPosting();
      return;
    }
    if (action === 'countries') {
      onExploreCountries();
      return;
    }
    const idMap: Record<'offers' | 'free' | 'faqs', string> = {
      offers: 'recruiter-offers',
      free: 'recruiter-no-subscription',
      faqs: 'recruiter-faqs',
    };
    const el = typeof document !== 'undefined' ? document.getElementById(idMap[action]) : null;
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const slide = RECRUITER_SLIDES[currentSlideIndex];

  return (
    <div className="bg-[#061B36]">
      <section
        id="recruiter-hero"
        aria-label="Recruiter Hero Carousel"
        className="relative flex min-h-[calc(100svh-7.5rem)] flex-col justify-center overflow-hidden bg-[#061B36] text-white pt-14 pb-16 sm:pt-20 sm:pb-20 isolate"
      >
        {/* Right-Anchored Sliding Background Images Layer (matching Home & Vendor Hero architecture) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-[-1]"
        >
          {RECRUITER_SLIDES.map((s, index) => {
            const isActive = index === currentSlideIndex;
            const isPrev =
              index === (currentSlideIndex - 1 + RECRUITER_SLIDES.length) % RECRUITER_SLIDES.length;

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

          {/* Desktop Signature Navy Scrim */}
          <div
            className="pointer-events-none absolute inset-0 z-[-1] hidden min-[901px]:block"
            style={{
              background:
                'linear-gradient(90deg, #061B36 0%, #061B36 40%, rgba(6,27,54,0.88) 56%, rgba(6,27,54,0.58) 76%, rgba(6,27,54,0.44) 100%), linear-gradient(0deg, rgba(6,27,54,0.75), rgba(6,27,54,0) 40%)',
            }}
          />

          {/* Mobile & Small Tablet Scrim */}
          <div
            className="pointer-events-none absolute inset-0 z-[-1] min-[901px]:hidden block"
            style={{
              background:
                'linear-gradient(90deg, rgba(6,27,54,0.95), rgba(6,27,54,0.78)), linear-gradient(0deg, #061B36, rgba(6,27,54,0.12) 45%)',
            }}
          />
        </div>

        {/* Main Aligned Container */}
        <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-center gap-8 lg:gap-10">
            {/* Left Column: Recruiter Hero Carousel & Corridor Metrics */}
            <div className="lg:col-span-7 min-w-0">
              {/* Category Slide Navigation Pills */}
              <div
                ref={tabsContainerRef}
                className="relative flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 mb-4 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              >
                {RECRUITER_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => handleTabClick(idx)}
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] sm:text-[0.72rem] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                      idx === currentSlideIndex
                        ? 'bg-[#D6952F] text-[#061B36] shadow-[0_4px_12px_rgba(214,149,47,0.35)]'
                        : 'bg-white/10 hover:bg-white/20 text-[#C9D3EA] border border-white/10'
                    }`}
                  >
                    <span>{s.topic}</span>
                  </button>
                ))}
              </div>

              {/* Stable Fixed-Height Slide Grid Stack */}
              <div className="grid">
                {RECRUITER_SLIDES.map((s, idx) => {
                  const isActive = idx === currentSlideIndex;
                  return (
                    <div
                      key={isActive ? `${s.id}-active` : s.id}
                      aria-hidden={!isActive}
                      className={`col-start-1 row-start-1 max-w-3xl text-left ${
                        isActive
                          ? 'hero-slide-scroll relative z-10'
                          : 'invisible opacity-0 pointer-events-none select-none'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2 sm:mb-2.5">
                        {s.badgeIcon}
                        <span className="text-[10.5px] sm:text-[0.78rem] font-bold tracking-[0.14em] uppercase text-[#F0C27B]">
                          {s.badge}
                        </span>
                      </div>

                      <h1 className="text-white font-bold tracking-[-0.02em] leading-[1.14] text-[1.85rem] sm:text-[clamp(2.1rem,3.6vw,3.15rem)]">
                        {s.titleLeading}{' '}
                        <em className="not-italic text-[#D6952F]">{s.titleHighlight}</em>
                      </h1>

                      <p className="text-[#C9D3EA] text-sm sm:text-[1.03rem] leading-[1.58] max-w-[620px] mt-3 sm:mt-4 mb-5">
                        {s.subtitle}
                      </p>

                      {/* 3 Quick Highlight Chips */}
                      <div className="hidden sm:grid sm:grid-cols-3 gap-2.5 max-w-[700px] mb-6">
                        {s.bulletPoints.map((point) => (
                          <div
                            key={point}
                            className="flex items-center gap-2 bg-white/[0.08] backdrop-blur-sm border border-white/15 rounded-lg px-3 py-2 text-[0.79rem] text-slate-100"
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

              {/* Primary & Secondary Action CTAs (with Home/Vendor shine effect) */}
              <div className="mt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToTarget(slide.ctaPrimary.action)}
                  className="relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-[#D3A24C] to-[#B8832F] px-6 py-3.5 text-sm sm:text-[0.95rem] font-bold text-[#061B36] shadow-[0_12px_30px_-12px_rgba(200,148,62,0.75)] ring-1 ring-inset ring-white/20 transition-all duration-300 [@media(hover:hover)]:lg:hover:-translate-y-0.5 hover:from-[#DBAA55] hover:to-[#C08A32] cursor-pointer"
                >
                  <span>{slide.ctaPrimary.label}</span>
                  <span
                    aria-hidden="true"
                    className="btn-shine absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToTarget(slide.ctaSecondary.action)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/[0.06] px-6 py-3.5 text-sm sm:text-[0.95rem] font-bold text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white/[0.12] cursor-pointer"
                >
                  <span>{slide.ctaSecondary.label}</span>
                </button>

                <Link
                  href="/recruitment-vendor"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-[#F0C27B] hover:underline no-underline"
                >
                  <span>Agency Empanelment &amp; RFPs →</span>
                </Link>
              </div>

              {/* Signature Mint Metric Strip */}
              <div className="grid grid-cols-3 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-8 mt-6 sm:mt-8">
                <div>
                  <b className="block text-xl sm:text-[1.75rem] text-[#86EFAC] font-bold font-sans leading-tight">
                    ₹0 / $0
                  </b>
                  <span className="text-[#AEB9D6] text-[11px] sm:text-[0.82rem] leading-tight block">
                    no subscription needed
                  </span>
                </div>
                <div>
                  <b className="block text-xl sm:text-[1.75rem] text-[#86EFAC] font-bold font-sans leading-tight">
                    6 Vaults
                  </b>
                  <span className="text-[#AEB9D6] text-[11px] sm:text-[0.82rem] leading-tight block">
                    segmented by seniority
                  </span>
                </div>
                <div>
                  <b className="block text-xl sm:text-[1.75rem] text-[#86EFAC] font-bold font-sans leading-tight">
                    24+
                  </b>
                  <span className="text-[#AEB9D6] text-[11px] sm:text-[0.82rem] leading-tight block">
                    active global hubs
                  </span>
                </div>
              </div>

              {/* Global Corridor Marquee Strip (aligned with Home Hero) */}
              <div className="mt-5 overflow-hidden py-1 max-w-full [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-20px),transparent)]">
                <div className="flex w-max items-center animate-country-marquee">
                  {[0, 1].map((copyIdx) => (
                    <div
                      key={copyIdx}
                      aria-hidden={copyIdx === 1}
                      className="flex shrink-0 items-center gap-2 pr-2"
                    >
                      {CORRIDOR_MARQUEE.map((country) => (
                        <button
                          key={`${copyIdx}-${country}`}
                          type="button"
                          tabIndex={copyIdx === 1 ? -1 : undefined}
                          onClick={onExploreCountries}
                          className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 bg-[rgba(34,197,94,0.14)] hover:bg-white/[0.18] border border-[rgba(134,239,172,0.5)] text-white rounded-full py-1 px-3 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#86EFAC]" />
                          <span>{country}</span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Recruiter-Only Login Form */}
            <div className="lg:col-span-5 w-full max-w-[460px] mx-auto lg:max-w-none">
              <RecruiterLoginCard onStartPosting={onStartPosting} />
            </div>
          </div>
        </div>
      </section>

      {/* Navy Trust Feature Strip Beneath Hero (matching Recruitment Vendor strip) */}
      <div className="border-t border-white/10 bg-[#041226]">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 lg:grid-cols-4 gap-3 px-4 py-4 sm:px-5">
          {TRUST_FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center sm:justify-start gap-2.5 text-xs sm:text-[13px] font-semibold text-slate-200"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D6952F]/15 text-[#F0C27B] border border-[#D6952F]/30">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
