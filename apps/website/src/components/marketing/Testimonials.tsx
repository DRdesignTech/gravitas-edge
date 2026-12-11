'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';
import Eyebrow from './Eyebrow';
import ScrollReveal from './ScrollReveal';

type TestimonialItem = {
  name: string;
  role: string;
  badge?: string | null;
  quote: string;
  linkedinUrl?: string | null;
};

const fallbackTestimonials: TestimonialItem[] = [
  {
    name: 'Simran Khurana',
    badge: '45% Pay Jump',
    role: 'Lead Product Manager @ FinTech Growth Scale-Up',
    quote:
      'I found a Lead PM role 3 weeks before it was posted publicly on LinkedIn. Applied directly to the VP via the email provided in the Gravitas Vault, and was offered top-band equity + a 45% pay bump.',
  },
  {
    name: 'Adil Mahmood',
    badge: 'Tax-Free UAE Relocation',
    role: 'Director of Infrastructure @ Enterprise SaaS (Dubai)',
    quote:
      'Moving to Dubai was my goal. The Middle East Vault gave me the direct headhunter list and active pre-market roles. I contacted the talent partner directly and landed a key tax-free package without applying blindly on portals.',
  },
  {
    name: 'Neha Bansal',
    badge: 'Hired in 12 Days',
    role: 'Senior Data Engineer @ Global Analytics Firm (London)',
    quote:
      'The Global Vault surfaced a Senior Data Engineer role that was only being shared through internal referrals. I reached the hiring manager directly and had an offer in under two weeks — no portal queue, no blind applications.',
  },
  {
    name: 'Rohan Mehta',
    badge: 'Pre-Market Access',
    role: 'Growth Marketing Lead @ FinTech Scale-Up (Singapore)',
    quote:
      'I connected with the founder before the role was even advertised. The direct contact in the Vault made the difference — the whole process felt personal and fast instead of automated.',
  },
  {
    name: 'Aisha Rahman',
    badge: 'Back After a Break',
    role: 'Finance Controller @ Manufacturing Group (Frankfurt)',
    quote:
      'After a two-year career break I was nervous about portals. Gravitas Edge let me speak to the consultant actually hiring for the role, which rebuilt my confidence and led to a strong offer.',
  },
  {
    name: 'Vikram Nair',
    badge: '35% Pay Uplift',
    role: 'VP Engineering @ HealthTech Platform',
    quote:
      'The senior leadership opportunities were genuinely above my current band. Direct access to the decision-maker helped me negotiate a 35% pay uplift and a clear path into a CTO track.',
  },
  {
    name: 'Priya Sethi',
    badge: 'Global Relocation',
    role: 'Regional Sales Director @ Logistics MNC (Singapore)',
    quote:
      'The International Vault gave me recruiter contacts across Singapore and the Gulf. I interviewed directly with the regional head and relocated with full visa support.',
  },
];

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function StarIcon({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l2.9 6.26 6.9.6-5.2 4.55 1.55 6.74L12 16.9l-6.15 3.25 1.55-6.74L2.2 8.86l6.9-.6L12 2z" />
    </svg>
  );
}

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <div className="flex h-full w-[224px] min-[900px]:w-[250px] shrink-0 flex-col rounded-xl border border-[#E9E5DC] bg-gradient-to-b from-white to-[#FCFAF6] p-[18px] pb-4 shadow-[0_6px_18px_-12px_rgba(6,27,54,0.3)] transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#1E3557] dark:from-[#0E2340] dark:to-[#0B1C34] dark:shadow-none">
      <div className="flex items-start justify-between gap-2">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#061B36] text-[10px] font-bold text-[#D6952F] ring-1 ring-[#D6952F]/30"
        >
          {initials(item.name)}
        </span>
        {item.badge && (
          <span className="whitespace-nowrap rounded-full bg-[#061B36] px-2 py-0.5 text-[9px] font-semibold text-[#F0C27B] dark:bg-[#1D3B66]">
            {item.badge}
          </span>
        )}
      </div>

      <div
        className="my-2 flex items-center gap-0.5 text-[#D6952F]"
        role="img"
        aria-label="Rated 5 out of 5 stars"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <StarIcon key={i} />
        ))}
      </div>

      <blockquote className="flex-1 text-[11.5px] leading-[1.6] text-[#1A2236] dark:text-[#E2E8F0]">
        &ldquo;{item.quote}&rdquo;
      </blockquote>

      <div className="mt-3.5 border-t border-[#E9E5DC] pt-3 dark:border-[#1E3557]">
        {item.linkedinUrl ? (
          <a
            href={item.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 text-[11px] font-bold text-[#061B36] transition-colors hover:text-[#D6952F] dark:text-white dark:hover:text-[#F0C27B]"
            title={`Open ${item.name}'s LinkedIn profile`}
          >
            <span>{item.name}</span>
            <svg
              aria-hidden="true"
              className="h-3 w-3 text-[#D6952F] transition-transform group-hover:-translate-y-0.5"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 110-4.14 2.07 2.07 0 010 4.14zM7.12 20.45H3.56V9h3.56v11.45z" />
            </svg>
          </a>
        ) : (
          <b className="block text-[11px] font-bold text-[#061B36] dark:text-white">{item.name}</b>
        )}
        <span className="mt-0.5 block text-[10px] leading-tight text-[#5B6479] dark:text-[#94A3B8]">
          {item.role}
        </span>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(fallbackTestimonials);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const resumeTimerRef = useRef<number | null>(null);

  const pauseAndScheduleResume = useCallback(() => {
    setIsPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsPaused(false);
      resumeTimerRef.current = null;
    }, 2000);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<TestimonialItem[]>('/testimonials')
      .then((items) => {
        if (active && Array.isArray(items) && items.length > 0) {
          setTestimonials(items);
          setActiveIndex(0);
        }
      })
      .catch(() => {
        // On failure keep the static list so the section never looks broken.
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isPaused, testimonials.length]);

  useEffect(() => {
    const container = carouselRef.current;
    const activeCard = itemRefs.current[activeIndex];
    if (!container || !activeCard) return;
    const targetLeft =
      activeCard.offsetLeft - container.clientWidth / 2 + activeCard.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeIndex]);

  const goToIndex = useCallback(
    (index: number) => {
      const len = testimonials.length;
      if (len === 0) return;
      setActiveIndex(((index % len) + len) % len);
      pauseAndScheduleResume();
    },
    [testimonials.length, pauseAndScheduleResume],
  );

  const current = testimonials[activeIndex] ?? testimonials[0];

  return (
    <section
      id="testimonials"
      onMouseEnter={pauseAndScheduleResume}
      onMouseLeave={pauseAndScheduleResume}
      onTouchStart={pauseAndScheduleResume}
      onFocusCapture={pauseAndScheduleResume}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToIndex(activeIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToIndex(activeIndex + 1);
        }
      }}
      className="relative py-6 sm:py-7 bg-[radial-gradient(900px_320px_at_50%_0%,#F7EFE2_0%,rgba(247,239,226,0)_75%)] dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mx-auto max-w-3xl text-center">
          <Eyebrow align="center" className="mb-3">
            What our subscribers say
          </Eyebrow>
          <h2 className="text-3xl font-bold tracking-tight text-[#061B36] sm:text-4xl lg:text-[2.6rem] leading-[1.15] dark:text-white mb-2">
            What Our Subscribers Say
          </h2>
          <p className="text-[0.95rem] text-[#5B6479] dark:text-slate-300">
            Real stories from executives and specialists reaching hiring teams directly. Click any
            card below to inspect.
          </p>
        </ScrollReveal>

        {current && (
          <ScrollReveal delay={90}>
            <div
              onClick={pauseAndScheduleResume}
              className="mt-10 rounded-3xl border border-[#D6952F]/35 bg-gradient-to-br from-[#061B36] via-[#0A2244] to-[#041226] p-6 sm:p-10 text-white shadow-xl relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#D6952F]/15 blur-3xl"
              />

              <div
                key={activeIndex}
                className="relative z-10 flex flex-col justify-between gap-6 animate-fadeIn"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D6952F] text-sm font-extrabold text-[#061B36] shadow-sm">
                      {initials(current.name)}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-white">{current.name}</span>
                        {current.badge && (
                          <span className="rounded-full border border-[#F0C27B]/40 bg-[#D6952F]/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#F0C27B]">
                            {current.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#AEB9D6]">{current.role}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className="mr-2 hidden sm:flex items-center gap-0.5 text-[#F0C27B]"
                      role="img"
                      aria-label="Rated 5 out of 5 stars"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <StarIcon key={i} className="h-3.5 w-3.5" />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goToIndex(activeIndex - 1);
                      }}
                      aria-label="Previous testimonial"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#F0C27B] hover:bg-[#D6952F] hover:text-[#061B36] cursor-pointer"
                    >
                      ←
                    </button>
                    <span className="text-xs font-semibold text-[#AEB9D6] tabular-nums px-1">
                      {activeIndex + 1} / {testimonials.length}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goToIndex(activeIndex + 1);
                      }}
                      aria-label="Next testimonial"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#F0C27B] hover:bg-[#D6952F] hover:text-[#061B36] cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                </div>

                <blockquote className="font-sans text-lg sm:text-2xl font-medium leading-relaxed text-white/95">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {current.linkedinUrl ? (
                    <a
                      href={current.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F0C27B] hover:underline"
                    >
                      <span>View {current.name}&apos;s LinkedIn →</span>
                    </a>
                  ) : (
                    <span />
                  )}

                  {/* Pagination Dots */}
                  {testimonials.length > 1 && (
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Select testimonial"
                    >
                      {testimonials.map((t, idx) => (
                        <button
                          key={t.name}
                          type="button"
                          role="tab"
                          aria-selected={idx === activeIndex}
                          aria-label={`View story from ${t.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            goToIndex(idx);
                          }}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === activeIndex
                              ? 'w-6 bg-[#F0C27B]'
                              : 'w-1.5 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* Interactive Horizontal Carousel of All Subscribers */}
        {testimonials.length > 1 && (
          <ScrollReveal delay={140}>
            <div
              ref={carouselRef}
              onScroll={pauseAndScheduleResume}
              className="mt-5 flex gap-3 overflow-x-auto pb-2 pt-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {testimonials.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.name}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`w-[235px] sm:w-[255px] shrink-0 rounded-2xl border p-3.5 text-left transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-[#D6952F] bg-white shadow-md ring-2 ring-[#D6952F]/20 -translate-y-0.5 dark:bg-[#0E2340]'
                        : 'border-[#E9E5DC] bg-white/85 hover:border-[#D6952F]/50 hover:-translate-y-0.5 dark:border-[#1E3557] dark:bg-[#0B1C34]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#061B36] dark:text-white">
                        {item.name}
                      </span>
                      {item.badge && (
                        <span className="shrink-0 rounded-full bg-[#D6952F]/15 px-2 py-0.5 text-[9px] font-bold text-[#9C6424] dark:text-[#F0C27B]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#5B6479] dark:text-slate-400">
                      {item.role}
                    </p>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>
        )}

        <ScrollReveal delay={180}>
          <p className="mt-6 text-center text-[0.85rem] text-[#5B6479] dark:text-slate-400">
            Individual subscriber experiences. Outcomes vary and are not guaranteed.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
