'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  HiArrowRight,
  HiBellAlert,
  HiCheck,
  HiCheckBadge,
  HiClipboardDocumentCheck,
  HiEnvelope,
  HiLockClosed,
  HiPause,
  HiPlay,
  HiSparkles,
  HiUserPlus,
} from 'react-icons/hi2';

interface RecruiterWorkflowProps {
  onPostNow: () => void;
}

interface WorkflowStep {
  number: string;
  icon: typeof HiUserPlus;
  title: string;
  shortDesc: string;
  bullets: string[];
  image: string;
  imagePos: string;
  stageTag: string;
  stageTitle: string;
  stageSub: string;
  previewBadge: string;
  previewTitle: string;
  previewRows: { label: string; value: string; accent?: boolean }[];
}

const STEPS: WorkflowStep[] = [
  {
    number: '01',
    icon: HiUserPlus,
    title: 'Log In & Verify',
    shortDesc: 'Create your free recruiter account using your work email — no card or plan required.',
    bullets: ['Instant corporate domain verification', 'Zero subscription or seat fees'],
    image:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=85',
    imagePos: 'object-top',
    stageTag: 'Step 01 · Free Onboarding',
    stageTitle: 'Verified Corporate Hiring Desk',
    stageSub: 'Same-day verification with ₹0 / $0 forever access',
    previewBadge: 'Verified Employer',
    previewTitle: 'Acme Global Talent Desk',
    previewRows: [
      { label: 'Work Domain', value: 'Verified ✓', accent: true },
      { label: 'Subscription Cost', value: 'Free (₹0)' },
    ],
  },
  {
    number: '02',
    icon: HiClipboardDocumentCheck,
    title: 'Add Job & Pick Vault',
    shortDesc:
      'Enter role specs, location, and map it to the matching seniority or country vault.',
    bullets: ['Target 6 tenure & global regional vaults', 'Toggle confidential stealth mode anytime'],
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=85',
    imagePos: 'object-center',
    stageTag: 'Step 02 · Mandate Setup',
    stageTitle: 'Precision Vault Targeting',
    stageSub: 'Route requisitions straight to pre-qualified talent bands',
    previewBadge: 'Stealth Ready',
    previewTitle: 'VP Strategy · Dubai DIFC',
    previewRows: [
      { label: 'Target Vault', value: 'Executive & UAE', accent: true },
      { label: 'Direct Routing', value: 'Corporate Inbox' },
    ],
  },
  {
    number: '03',
    icon: HiBellAlert,
    title: 'Subscribers Get Notified',
    shortDesc:
      'Matching vault members receive job email alerts and apply straight to your desk.',
    bullets: ['Automated email alerts on publish', 'Candidates reach your inbox with 0% commission'],
    image:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85',
    imagePos: 'object-center',
    stageTag: 'Step 03 · Auto Dispatch',
    stageTitle: 'Instant Vault Subscriber Alerts',
    stageSub: 'Subscribed members notified immediately via email',
    previewBadge: 'Dispatched Live',
    previewTitle: 'Vault Alert Triggered',
    previewRows: [
      { label: 'Email Alerts', value: 'Sent to Subscribers', accent: true },
      { label: 'Placement Fee', value: '0% Commission' },
    ],
  },
];

export function RecruiterWorkflow({ onPostNow }: RecruiterWorkflowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectStep = useCallback((idx: number) => {
    setActiveIndex(idx);
    setIsAutoPlaying(false);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsAutoPlaying(true);
    }, 8000);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STEPS.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const current = STEPS[activeIndex] ?? STEPS[0];

  return (
    <section
      id="recruiter-workflow"
      className="scroll-mt-24 border-b border-[#E9E5DC] bg-white py-14 sm:py-20 dark:border-[#1E3557] dark:bg-[#08172E]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Animated Stage Preview Showcase */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-[#DCE5F2] bg-[#061B36] shadow-2xl dark:border-[#1E3557]">
              {/* Top Interactive Progress Indicators */}
              <div className="absolute inset-x-4 top-4 z-20 flex items-center justify-between gap-2">
                <div className="flex flex-1 items-center gap-1.5">
                  {STEPS.map((step, idx) => (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => selectStep(idx)}
                      aria-label={`Jump to step ${step.number}: ${step.title}`}
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25 cursor-pointer"
                    >
                      <span
                        className={`block h-full rounded-full bg-[#D6952F] transition-all duration-500 ${
                          idx === activeIndex ? 'w-full' : idx < activeIndex ? 'w-full opacity-60' : 'w-0'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((v) => !v)}
                  aria-label={isAutoPlaying ? 'Pause workflow preview' : 'Play workflow preview'}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/25 bg-[#061B36]/80 text-[#F0C27B] backdrop-blur-md transition hover:bg-white/15 cursor-pointer"
                >
                  {isAutoPlaying ? (
                    <HiPause className="h-3.5 w-3.5" />
                  ) : (
                    <HiPlay className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {/* Animated Photo Crossfade Container */}
              <div className="relative aspect-[4/4.1] sm:aspect-[16/13] lg:aspect-[4/4.4] w-full overflow-hidden">
                {STEPS.map((step, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={step.number}
                      src={step.image}
                      alt={step.title}
                      className={`absolute inset-0 h-full w-full object-cover ${step.imagePos} transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive
                          ? 'opacity-85 scale-100'
                          : 'opacity-0 scale-105 pointer-events-none'
                      }`}
                    />
                  );
                })}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041022] via-[#061B36]/55 to-[#061B36]/25"
                />

                {/* Animated Live Simulation Overlay Card */}
                <div className="absolute inset-x-4 bottom-4 sm:inset-x-5 sm:bottom-5 z-20">
                  <div
                    key={current.number}
                    className="hero-slide-scroll rounded-2xl border border-[#F0C27B]/35 bg-[#061B36]/90 p-4 sm:p-5 text-white shadow-2xl backdrop-blur-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                        {current.stageTag}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-[#86EFAC] border border-emerald-400/30">
                        <HiCheckBadge className="h-3 w-3" />
                        {current.previewBadge}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-white">
                      {current.stageTitle}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-300">{current.stageSub}</p>

                    {/* Mini Live Simulation Box */}
                    <div className="mt-3.5 rounded-xl border border-white/10 bg-[#0A2242]/90 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-white">
                        <span className="flex items-center gap-1.5 truncate">
                          {activeIndex === 0 && (
                            <HiCheckBadge className="h-4 w-4 shrink-0 text-[#F0C27B]" />
                          )}
                          {activeIndex === 1 && (
                            <HiLockClosed className="h-4 w-4 shrink-0 text-[#F0C27B]" />
                          )}
                          {activeIndex === 2 && (
                            <HiEnvelope className="h-4 w-4 shrink-0 text-[#F0C27B]" />
                          )}
                          <span className="truncate">{current.previewTitle}</span>
                        </span>
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
                        {current.previewRows.map((row) => (
                          <div key={row.label} className="min-w-0">
                            <span className="block text-[9.5px] uppercase tracking-wider text-slate-400">
                              {row.label}
                            </span>
                            <span
                              className={`block truncate text-[11px] font-bold ${
                                row.accent ? 'text-[#86EFAC]' : 'text-[#F0C27B]'
                              }`}
                            >
                              {row.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Interactive 3-Step Timeline */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#061B36] dark:bg-[#152943] dark:text-[#F0C27B]">
                <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
                How Job Posting Works
              </span>
              <h2 className="mt-2.5 font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
                Three Simple Steps to Hire Direct
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#5B6479] dark:text-slate-300">
                Click any step below to preview how your job moves from creation to candidate alerts.
              </p>
            </div>

            <div className="relative space-y-3.5">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => selectStep(idx)}
                    aria-pressed={isActive}
                    className={`group relative w-full text-left overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'border-[#D6952F] bg-gradient-to-r from-[#061B36] to-[#0C2548] text-white shadow-xl scale-[1.01]'
                        : 'border-[#DCE5F2] bg-[#F8FAFD] text-[#061B36] hover:border-[#D6952F]/60 hover:bg-white dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <span
                          className={`relative flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${
                            isActive
                              ? 'bg-[#D6952F] text-[#061B36] shadow-md scale-105'
                              : 'bg-[#061B36] text-[#F0C27B] border border-[#D6952F]/40'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span
                          className={`font-mono text-[10px] font-extrabold ${
                            isActive ? 'text-[#F0C27B]' : 'text-[#C8842D] dark:text-[#F0C27B]'
                          }`}
                        >
                          {step.number}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3
                            className={`text-base font-extrabold transition-colors ${
                              isActive ? 'text-white' : 'text-[#061B36] dark:text-white'
                            }`}
                          >
                            {step.title}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-opacity ${
                              isActive
                                ? 'bg-[#D6952F]/20 text-[#F0C27B] opacity-100'
                                : 'bg-[#EEF4FC] text-[#5B6479] dark:bg-[#152943] dark:text-slate-300 opacity-80'
                            }`}
                          >
                            {isActive ? 'Active' : `Step ${step.number}`}
                          </span>
                        </div>

                        <p
                          className={`mt-1 text-xs sm:text-sm leading-relaxed ${
                            isActive ? 'text-slate-200' : 'text-[#5B6479] dark:text-slate-300'
                          }`}
                        >
                          {step.shortDesc}
                        </p>

                        {/* Smooth Expandable Highlights on Active Step */}
                        <div
                          className={`grid transition-all duration-300 ease-out ${
                            isActive ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                          }`}
                        >
                          <div className="overflow-hidden flex flex-wrap gap-2">
                            {step.bullets.map((bullet) => (
                              <span
                                key={bullet}
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#F0C27B]"
                              >
                                <HiCheck className="h-3 w-3 text-[#86EFAC]" />
                                <span>{bullet}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={onPostNow}
                className="relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-[#D3A24C] to-[#B8832F] px-6 py-3 text-xs sm:text-sm font-extrabold text-[#061B36] shadow-md transition-all [@media(hover:hover)]:lg:hover:-translate-y-0.5 hover:brightness-105 cursor-pointer"
              >
                <span>Post a Role Now</span>
                <HiArrowRight className="h-4 w-4" />
                <span
                  aria-hidden="true"
                  className="btn-shine absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                />
              </button>

              <button
                type="button"
                onClick={() => selectStep((activeIndex + 1) % STEPS.length)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9C6424] hover:underline dark:text-[#F0C27B] cursor-pointer"
              >
                <span>Next Step ({activeIndex + 1}/{STEPS.length})</span>
                <HiArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
