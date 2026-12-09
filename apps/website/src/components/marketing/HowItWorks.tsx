'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import {
  HiArrowRight,
  HiChevronDown,
  HiOutlineBriefcase,
  HiOutlineMagnifyingGlass,
  HiOutlinePaperAirplane,
  HiOutlineShieldCheck,
  HiOutlineUsers,
} from 'react-icons/hi2';
import { scrollToAnchor } from '@/lib/scroll';
import { WORLD_MAP_PATHS } from './worldMapData';

export interface HowItWorksStep {
  num: string;
  tag: string;
  title: string;
  description: string;
  icon?: 'search' | 'users' | 'send' | 'briefcase' | 'shield';
}

const DEFAULT_STEPS: HowItWorksStep[] = [
  {
    num: '01',
    tag: 'Discover',
    title: 'Discover',
    description: 'Explore curated opportunities across global markets.',
    icon: 'search',
  },
  {
    num: '02',
    tag: 'Connect',
    title: 'Connect',
    description: 'Access relevant hiring contacts.',
    icon: 'users',
  },
  {
    num: '03',
    tag: 'Apply',
    title: 'Apply',
    description: 'Follow direct application pathways.',
    icon: 'send',
  },
];

function StepBadgeIcon({ icon, idx }: { icon?: HowItWorksStep['icon']; idx: number }) {
  const cls = 'h-7 w-7 stroke-[1.85] text-[#061B36] dark:text-[#F0C27B]';
  const resolved =
    icon ?? (idx === 0 ? 'search' : idx === 1 ? 'users' : idx === 2 ? 'send' : 'shield');
  switch (resolved) {
    case 'search':
      return <HiOutlineMagnifyingGlass className={cls} aria-hidden="true" />;
    case 'users':
      return <HiOutlineUsers className={cls} aria-hidden="true" />;
    case 'send':
      return <HiOutlinePaperAirplane className={`${cls} -rotate-12`} aria-hidden="true" />;
    case 'briefcase':
      return <HiOutlineBriefcase className={cls} aria-hidden="true" />;
    default:
      return <HiOutlineShieldCheck className={cls} aria-hidden="true" />;
  }
}

function CardBottomSilhouette({ idx }: { idx: number }) {
  if (idx === 0) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full overflow-hidden"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.88) 65%, black 100%)',
          maskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.88) 65%, black 100%)',
        }}
      >
        <img
          src="/images/upload_resume_london_day.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-[42%_68%] grayscale contrast-125 opacity-[0.34] dark:opacity-[0.22]"
        />
      </div>
    );
  }
  if (idx === 1) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full overflow-hidden"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.92) 62%, black 100%)',
          maskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.92) 62%, black 100%)',
        }}
      >
        <img
          src="/images/hero_slide_benefits.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-[46%_54%] grayscale contrast-125 brightness-110 opacity-[0.32] dark:opacity-[0.22]"
        />
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full overflow-hidden"
      style={{
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.9) 62%, black 100%)',
        maskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.9) 62%, black 100%)',
      }}
    >
      <img
        src="/images/countries/US.jpg"
        alt=""
        loading="lazy"
        className="h-full w-full object-cover object-[50%_75%] grayscale contrast-115 opacity-[0.22] dark:opacity-[0.16]"
      />
      <svg
        viewBox="0 0 320 96"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full text-[#64748B] opacity-40 dark:text-[#9FB0CC] dark:opacity-35"
      >
        <path
          fill="currentColor"
          d="M178 70l-6 6h4v20h4V76h4l-6-6zm28-10l-7 7h4.5v29h5V67h4.5l-7-7zm30-12l-8 8h5v40h6V56h5l-8-8zm32-14l-9 9h5.5v53h7V43h5.5l-9-9z"
        />
      </svg>
    </div>
  );
}

interface HowItWorksProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  steps?: HowItWorksStep[];
  showBackwardsAnchor?: boolean;
  ctaLabel?: string;
  ctaHref?: string;
}

export default function HowItWorks({
  id = 'how',
  eyebrow = 'HOW IT WORKS',
  title = 'Discover. Connect. Apply.',
  subtitle = 'A simple way to access curated opportunities through the right connections.',
  steps = DEFAULT_STEPS,
  showBackwardsAnchor = true,
  ctaLabel = 'Explore Free Preview',
  ctaHref = '#free-preview',
}: HowItWorksProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isThreeSteps = steps.length <= 3;

  // Render "Connect." in warm metallic gold inside the default 3-word heading
  const renderStyledTitle = () => {
    if (title === 'Discover. Connect. Apply.') {
      return (
        <>
          Discover. <span className="text-[#C8943E] dark:text-[#F0C27B]">Connect.</span> Apply.
        </>
      );
    }
    return title;
  };

  return (
    <section
      ref={sectionRef}
      id={id}
      className="relative overflow-hidden bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38] py-9 sm:py-12"
    >
      {/* Anchor for backwards compatibility & header scroll spy */}
      {showBackwardsAnchor && (
        <div id="how-it-works" className="absolute top-0" aria-hidden="true" />
      )}

      {/* Top-Left Dotted World Map Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[320px] w-[520px] opacity-40 dark:opacity-15"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 75% at 24% 38%, rgba(0,0,0,1) 25%, transparent 88%)',
          maskImage:
            'radial-gradient(ellipse 80% 75% at 24% 38%, rgba(0,0,0,1) 25%, transparent 88%)',
        }}
      >
        <svg viewBox="0 0 1000 500" className="h-full w-full" preserveAspectRatio="xMinYMin slice">
          <defs>
            <pattern id="how-world-dots" width="5" height="5" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.25" fill="#94A3B8" />
            </pattern>
          </defs>
          {WORLD_MAP_PATHS.map((p) => (
            <path key={p.n} d={p.d} fill="url(#how-world-dots)" />
          ))}
        </svg>
      </div>

      {/* Bottom-Left Subtle Westminster / London Eye Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-44 w-96 overflow-hidden"
        style={{
          WebkitMaskImage: 'linear-gradient(to top right, black 20%, transparent 82%)',
          maskImage: 'linear-gradient(to top right, black 20%, transparent 82%)',
        }}
      >
        <img
          src="/images/upload_resume_westminster.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-left-bottom opacity-[0.14] grayscale contrast-125 dark:opacity-[0.1]"
        />
      </div>

      {/* Bottom Navy & Gold Sweeping Accent Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-7 sm:h-10 w-full"
      >
        <path
          d="M0,18 Q180,68 420,72 L0,72 Z M1020,72 Q1260,68 1440,18 L1440,72 Z"
          fill="#C8943E"
          fillOpacity="0.72"
        />
        <path
          d="M0,26 Q175,69 400,72 L0,72 Z M1040,72 Q1265,69 1440,26 L1440,72 Z"
          fill="#061B36"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-5">
        {/* Centered Pill Eyebrow Header with Flanked Gold Lines */}
        <div className="text-center">
          <div className="mb-3 flex items-center justify-center gap-3 sm:gap-4">
            <span
              aria-hidden="true"
              className="h-px w-12 sm:w-28 bg-gradient-to-r from-transparent to-[#C8943E]/70"
            />
            <span className="rounded-full border border-[#D9C7A3] bg-white/85 px-4 py-1 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#475569] shadow-2xs dark:border-[#C8943E]/35 dark:bg-[#0D2038] dark:text-[#F0C27B]">
              {eyebrow}
            </span>
            <span
              aria-hidden="true"
              className="h-px w-12 sm:w-28 bg-gradient-to-l from-transparent to-[#C8943E]/70"
            />
          </div>

          <h2 className="font-serif-heading text-[2rem] sm:text-[2.75rem] font-bold tracking-[-0.02em] leading-[1.12] text-[#061B36] dark:text-[#F2F5FA]">
            {renderStyledTitle()}
          </h2>
          <p className="mx-auto mt-2.5 max-w-[620px] text-sm sm:text-[1.02rem] text-[#475569] dark:text-[#9FB0CC]">
            {subtitle}
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-3.5 h-[2px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#C8943E] to-transparent"
          />
        </div>

        {/* 3 Elevated Arched Cards with Circular Arrow Connectors */}
        <div
          className={`mt-10 sm:mt-12 ${
            isThreeSteps
              ? 'mx-auto flex max-w-5xl flex-col lg:flex-row lg:items-stretch gap-8 lg:gap-0'
              : 'grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {steps.map((step, idx) => (
            <Fragment key={step.num}>
              <div
                className="group relative flex flex-1 flex-col items-center rounded-[22px] border border-[#D9C7A3] bg-gradient-to-b from-white via-[#FCFBF7] to-[#F7F1E5] px-6 pt-12 pb-24 text-center shadow-[0_18px_40px_-20px_rgba(6,27,54,0.18)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C8943E] hover:shadow-[0_24px_48px_-18px_rgba(200,148,62,0.32)] dark:border-[#243E63] dark:from-[#0F2442] dark:via-[#0C1E38] dark:to-[#081529]"
                style={{
                  opacity: inView ? 1 : 0,
                  transform: inView ? 'translateY(0)' : 'translateY(18px)',
                  transition: `opacity 550ms cubic-bezier(0.22, 1, 0.36, 1) ${
                    idx * 110
                  }ms, transform 550ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 110}ms`,
                }}
              >
                {/* Floating Top Number Cap (`01`, `02`, `03`) */}
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 inline-flex h-7 min-w-[3.2rem] items-start justify-center rounded-t-full border border-b-0 border-[#D9C7A3] bg-[#FCF9F1] px-3 pt-1 text-[11px] font-bold tracking-wider text-[#475569] shadow-2xs dark:border-[#C8943E]/40 dark:bg-[#0C1E38] dark:text-[#F0C27B]">
                  {step.num}
                </span>

                {/* Double-Ringed Golden Circular Icon Crest overlapping Top Card Edge */}
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-1/3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#D6BA82] bg-gradient-to-b from-white to-[#FAF2DF] shadow-[0_6px_16px_-4px_rgba(200,148,62,0.35)] ring-4 ring-[#FAF8F3] transition-transform duration-300 group-hover:scale-105 dark:border-[#D6952F] dark:from-[#12294A] dark:to-[#09182E] dark:ring-[#08172E]">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E5D3AD] bg-white dark:border-[#D6952F]/40 dark:bg-[#0D2038]">
                    <StepBadgeIcon icon={step.icon} idx={idx} />
                  </div>
                </div>

                <h3 className="mt-2 font-serif-heading text-[1.4rem] font-bold leading-snug text-[#061B36] dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[230px] text-[13.5px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
                  {step.description}
                </p>

                {/* Subtle Architectural / Illustration Footer Image */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden rounded-b-[22px] h-24">
                  <CardBottomSilhouette idx={idx} />
                </div>

                {/* Warm Metallic Gold Bottom Trim Accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 bottom-0 h-[3px] rounded-full bg-gradient-to-r from-[#D4A446]/80 via-[#F0C27B]/25 to-[#D4A446]/80"
                />
              </div>

              {/* Curved Thin Gold Line + Circular Arrow Connector */}
              {isThreeSteps && idx < steps.length - 1 && (
                <div
                  aria-hidden="true"
                  className="relative flex shrink-0 items-center justify-center lg:w-14"
                >
                  <div className="hidden lg:block absolute inset-x-0 top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-[#D9C7A3]/60 via-[#C8943E] to-[#D9C7A3]/60" />
                  <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#D9C7A3] bg-white text-[#9A6719] shadow-xs dark:border-[#C8943E]/45 dark:bg-[#0D2038] dark:text-[#F0C27B]">
                    <HiChevronDown className="h-4 w-4 lg:hidden" />
                    <HiArrowRight className="hidden h-3.5 w-3.5 lg:block" />
                  </span>
                </div>
              )}
            </Fragment>
          ))}
        </div>

        {/* Bottom Centered Dark-Navy Gold-Trimmed Pill CTA with Diamond Side Lines */}
        {showBackwardsAnchor && (
          <div className="mt-8 sm:mt-10 flex items-center justify-center gap-3 sm:gap-5">
            <div aria-hidden="true" className="hidden sm:flex items-center">
              <span className="h-px w-20 md:w-32 bg-gradient-to-r from-transparent to-[#C8943E]/70" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C8943E]" />
            </div>

            <a
              href={ctaHref}
              onClick={(e) => {
                if (ctaHref.startsWith('#')) {
                  e.preventDefault();
                  const target = ctaHref.replace('#', '');
                  scrollToAnchor(target);
                  window.history.replaceState(null, '', ctaHref);
                }
              }}
              className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#C8943E]/75 bg-gradient-to-b from-[#0B2545] to-[#041226] px-7 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(6,27,54,0.48)] transition-all hover:-translate-y-0.5 hover:border-[#F0C27B] hover:shadow-[0_16px_32px_-10px_rgba(200,148,62,0.45)] no-underline cursor-pointer dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]"
            >
              <span>{ctaLabel}</span>
              <HiArrowRight className="h-4 w-4 text-[#F0C27B] dark:text-[#061B36]" />
            </a>

            <div aria-hidden="true" className="hidden sm:flex items-center">
              <span className="h-1.5 w-1.5 rotate-45 bg-[#C8943E]" />
              <span className="h-px w-20 md:w-32 bg-gradient-to-l from-transparent to-[#C8943E]/70" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
