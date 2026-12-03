'use client';

import { useEffect, useState } from 'react';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import {
  HiArrowRight,
  HiBolt,
  HiCheck,
  HiCheckBadge,
  HiClipboardDocumentCheck,
  HiEnvelope,
  HiGlobeAlt,
  HiSparkles,
} from 'react-icons/hi2';

interface OfferingTab {
  id: string;
  tabLabel: string;
  shortDesc: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  icon: typeof HiClipboardDocumentCheck;
  image: string;
  mockupLabel: string;
  mockupTitle: string;
  mockupStatus: string;
  mockupRows: { k: string; v: string; gold?: boolean }[];
}

const OFFERING_TABS: OfferingTab[] = [
  {
    id: 'vault-posting',
    tabLabel: 'Free Job Posting',
    shortDesc: 'Publish roles into 6 vaults',
    tag: 'No Subscription Required',
    title: 'Publish Mandates Into Targeted Opportunity Vaults',
    description:
      'Skip generic job feeds. Post your open positions straight into curated career vaults segmented by experience tier and geography — completely free for hiring teams.',
    highlights: [
      '100% free job posting — zero employer plans or listing fees',
      'Target Early Career, Management, Leadership, Executive & Global vaults',
      'Structured role specs: location, industry, experience & compensation',
    ],
    icon: HiClipboardDocumentCheck,
    image:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=85',
    mockupLabel: 'Vault Mandate Composer',
    mockupTitle: 'VP Strategy & Growth · Dubai DIFC',
    mockupStatus: '₹0 Posting Fee',
    mockupRows: [
      { k: 'Target Vault', v: 'Executive & UAE Vault', gold: true },
      { k: 'Listing Cost', v: 'Free · No Subscription' },
    ],
  },
  {
    id: 'global-hiring',
    tabLabel: 'Global Talent Hiring',
    shortDesc: 'Hire across 24+ global hubs',
    tag: 'Cross-Border & Local Hiring',
    title: 'Hire Specialized Global Talent Across Borders',
    description:
      'Publish roles for local, relocating, or remote professionals across UAE, GCC, UK, Europe, India, Singapore, and North America — all from one free hiring desk.',
    highlights: [
      'Reach international and cross-border candidates in 24+ countries',
      'Target key corridors across Middle East, Europe, APAC & Americas',
      'Connect directly with global candidates ready for your region',
    ],
    icon: HiGlobeAlt,
    image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85',
    mockupLabel: 'Global Talent Reach',
    mockupTitle: 'Dubai · London · Singapore · New York',
    mockupStatus: '24+ Countries',
    mockupRows: [
      { k: 'Hiring Scope', v: 'Local, Relocation & Remote', gold: true },
      { k: 'Posting Cost', v: 'Free Globally (₹0 / $0)' },
    ],
  },
  {
    id: 'direct-inbox',
    tabLabel: 'Direct Hiring Desk',
    shortDesc: 'Inbox or ATS routing',
    tag: '0% Commission · Direct Outreach',
    title: 'Receive Applications Straight to Your Team',
    description:
      'Keep full control of your hiring pipeline. Route qualified professionals directly to your corporate recruiting email or external ATS application URL.',
    highlights: [
      'Applications go directly to your chosen inbox or application URL',
      'Zero agency markups or percentage placement commissions',
      'Communicate and shortlist directly with interested candidates',
    ],
    icon: HiEnvelope,
    image:
      'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=85',
    mockupLabel: 'Direct Routing Active',
    mockupTitle: 'Corporate Recruiting Inbox',
    mockupStatus: '0% Placement Fee',
    mockupRows: [
      { k: 'Delivery Path', v: 'Direct Email / ATS URL', gold: true },
      { k: 'Intermediaries', v: 'None (100% Direct)' },
    ],
  },
  {
    id: 'effortless-posting',
    tabLabel: 'No Extra Effort',
    shortDesc: 'Go live in under 3 minutes',
    tag: 'Simple Single-Step Publishing',
    title: 'Post a Job Without Complex Setup or Overhead',
    description:
      'Skip lengthy screening builders, ad budgets, and daily campaign tuning. Enter basic role details once, pick your target vault, and go live in minutes.',
    highlights: [
      'Clean single-screen job form — publish a role in under 3 minutes',
      'No screening rule setup, paid boosts, or daily bid management',
      'Simply paste your hiring email or existing ATS application link',
    ],
    icon: HiBolt,
    image:
      'https://images.unsplash.com/photo-1545239351-ef35f43d514b?auto=format&fit=crop&w=1200&q=85',
    mockupLabel: 'Fast Job Publishing',
    mockupTitle: 'One Simple Form · Ready to Go Live',
    mockupStatus: 'Under 3 Mins',
    mockupRows: [
      { k: 'Posting Steps', v: 'Title, Specs & Vault', gold: true },
      { k: 'Extra Setup', v: 'None Required' },
    ],
  },
];

export function RecruiterOffers() {
  const [activeIndex, setActiveIndex] = useState(0);

  // Auto-advance every 4 seconds in a continuous circular loop
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % OFFERING_TABS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeIndex]);

  const jumpToWorkflow = () => {
    const el = typeof document !== 'undefined' ? document.getElementById('recruiter-workflow') : null;
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="recruiter-offers"
      className="scroll-mt-24 border-b border-[#E9E5DC] bg-[#FAF8F5] py-14 sm:py-20 dark:border-[#1E3557] dark:bg-[#051021]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {/* Centered Header */}
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/35 bg-[#FFF9EC] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9C6424] dark:border-[#D6952F]/40 dark:bg-[#0E2340] dark:text-[#F0C27B]">
            <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
            What We Offer
          </span>
          <h2 className="mt-3 font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
            Focused Job Posting — Built for Direct Hiring
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm text-[#5B6479] dark:text-slate-300">
            No bloated subscriptions or paid candidate databases — just clean job posting into
            verified Opportunity Vaults with automated email alerts.
          </p>
        </ScrollReveal>

        {/* Top 4-Card Carousel Tab Switcher (Active tab stands out with 4s progress bar) */}
        <div
          className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3.5"
          role="tablist"
          aria-label="Recruiter offerings"
        >
          {OFFERING_TABS.map((tab, idx) => {
            const TabIcon = tab.icon;
            const active = idx === activeIndex;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`relative overflow-hidden flex items-center gap-3 rounded-2xl border p-3.5 sm:p-4 text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
                  active
                    ? 'border-[#D6952F] bg-gradient-to-br from-[#061B36] to-[#0D2B52] text-white shadow-xl ring-2 ring-[#D6952F]/30 -translate-y-0.5'
                    : 'border-[#DCE5F2] bg-white text-[#061B36] hover:border-[#D6952F]/60 hover:shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white'
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    active
                      ? 'bg-[#D6952F] text-[#061B36] shadow-sm scale-105'
                      : 'bg-[#EEF4FC] text-[#061B36] dark:bg-[#152943] dark:text-[#F0C27B]'
                  }`}
                >
                  <TabIcon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs sm:text-[13px] font-extrabold transition-colors duration-300 ${
                      active ? 'text-white' : 'text-[#061B36] dark:text-white'
                    }`}
                  >
                    {tab.tabLabel}
                  </p>
                  <p
                    className={`truncate text-[11px] transition-colors duration-300 ${
                      active ? 'text-[#F0C27B]' : 'text-[#5B6479] dark:text-slate-400'
                    }`}
                  >
                    {tab.shortDesc}
                  </p>
                </div>

                {active && (
                  <span
                    key={`progress-${activeIndex}`}
                    aria-hidden="true"
                    className="ge-offer-progress absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#D6952F] via-[#F0C27B] to-[#D6952F]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Elevated 2-Column Showcase Card with Fixed-Height Smooth Crossfade Layers */}
        <div className="mt-5 overflow-hidden rounded-3xl border border-[#DCE5F2] bg-white shadow-xl dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Copy & Checklist Column (All 4 mounted in CSS Grid for zero flicker/jump) */}
            <div className="lg:col-span-6 p-6 sm:p-9 lg:p-11 flex flex-col justify-between gap-6">
              <div className="grid">
                {OFFERING_TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={tab.id}
                      aria-hidden={!isActive}
                      className={`col-start-1 row-start-1 space-y-4 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                        isActive
                          ? 'opacity-100 translate-y-0 relative z-10 pointer-events-auto'
                          : 'opacity-0 translate-y-2 pointer-events-none select-none z-0'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B] border border-[#D6952F]/40">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-full bg-[#FFF9EC] border border-[#D6952F]/35 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]">
                          {tab.tag}
                        </span>
                      </div>

                      <h3 className="font-sans text-xl sm:text-2xl lg:text-[1.75rem] font-extrabold leading-snug text-[#061B36] dark:text-white">
                        {tab.title}
                      </h3>

                      <p className="text-xs sm:text-sm leading-relaxed text-[#5B6479] dark:text-slate-300">
                        {tab.description}
                      </p>

                      <ul className="space-y-2.5 pt-1">
                        {tab.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-xs sm:text-[13px] font-medium text-[#061B36] dark:text-slate-200"
                          >
                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                              <HiCheck className="h-3.5 w-3.5" />
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2F7] pt-5 dark:border-[#1E3557]">
                <button
                  type="button"
                  onClick={jumpToWorkflow}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D6952F] to-[#E5AC52] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#061B36] shadow-sm transition hover:brightness-105 cursor-pointer"
                >
                  <span>Post a Job Free</span>
                  <HiArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % OFFERING_TABS.length)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#9C6424] hover:underline dark:text-[#F0C27B] cursor-pointer"
                >
                  <span>
                    Next: {OFFERING_TABS[(activeIndex + 1) % OFFERING_TABS.length].tabLabel} →
                  </span>
                </button>
              </div>
            </div>

            {/* Right Visual Stage (Pre-mounted Crossfade Photos + Smooth Overlay Cards) */}
            <div className="relative min-h-[300px] sm:min-h-[360px] lg:col-span-6 overflow-hidden bg-[#061B36]">
              {OFFERING_TABS.map((tab, idx) => {
                const isActive = idx === activeIndex;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={tab.id}
                    src={tab.image}
                    alt={tab.tabLabel}
                    className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                      isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                    }`}
                  />
                );
              })}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#041022] via-[#061B36]/55 to-[#061B36]/25"
              />

              {/* Floating Live UI Preview Overlay Stack */}
              <div className="relative z-10 flex h-full items-end p-5 sm:p-8">
                <div className="grid w-full">
                  {OFFERING_TABS.map((tab, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <div
                        key={tab.id}
                        aria-hidden={!isActive}
                        className={`col-start-1 row-start-1 w-full rounded-2xl border border-[#F0C27B]/40 bg-[#08172E]/92 p-4 sm:p-5 text-white shadow-2xl backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                          isActive
                            ? 'opacity-100 translate-y-0 z-10'
                            : 'opacity-0 translate-y-3 pointer-events-none select-none z-0'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                            {tab.mockupLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-extrabold text-[#86EFAC] border border-emerald-400/30">
                            <HiCheckBadge className="h-3 w-3" />
                            {tab.mockupStatus}
                          </span>
                        </div>

                        <p className="mt-1.5 text-sm sm:text-base font-extrabold text-white">
                          {tab.mockupTitle}
                        </p>

                        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
                          {tab.mockupRows.map((row) => (
                            <div key={row.k} className="min-w-0">
                              <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                                {row.k}
                              </span>
                              <span
                                className={`block truncate text-xs font-bold ${
                                  row.gold ? 'text-[#F0C27B]' : 'text-white'
                                }`}
                              >
                                {row.v}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
