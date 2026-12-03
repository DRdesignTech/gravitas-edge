'use client';

import { useState } from 'react';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import {
  HiArrowRight,
  HiBolt,
  HiCheck,
  HiCurrencyDollar,
  HiShieldCheck,
  HiSparkles,
  HiUserGroup,
} from 'react-icons/hi2';

interface RecruiterNoSubscriptionProps {
  onGetStarted: () => void;
}

type TeamPresetKey = 'inhouse' | 'agency' | 'startup';
type PanelTab = 'breakdown' | 'model';
type CurrencyCode = 'INR' | 'USD';

const TEAM_PRESETS: {
  key: TeamPresetKey;
  label: string;
  tagline: string;
  perks: string[];
}[] = [
  {
    key: 'inhouse',
    label: 'Corporate HR',
    tagline: 'Built for internal TA teams replacing expensive job board credits.',
    perks: [
      'Free verified company hiring desk',
      'Unlimited listings across 6 vaults',
      'Automated subscriber email alerts',
      '0% commission or renewal lock-in',
    ],
  },
  {
    key: 'agency',
    label: 'Search Firm',
    tagline: 'Reach senior & executive candidates faster with stealth privacy.',
    perks: [
      'Confidential client name masking',
      'Direct candidate shortlist delivery',
      'Targeted CXO & GCC talent pools',
      'Zero listing or success fees',
    ],
  },
  {
    key: 'startup',
    label: 'Founder / Growth',
    tagline: 'Hire high-ownership leaders without agency retainer fees.',
    perks: [
      'Publish roles in under 3 minutes',
      'No credit card or recruiter seat fee',
      'AI readiness filters save review time',
      'Global remote & onsite reach',
    ],
  },
];

const MODEL_PILLARS = [
  {
    icon: HiUserGroup,
    title: '1. Candidates Fund Vault Access',
    desc: 'Senior talent subscribes for curated, pre-market mandates and direct recruiter contacts.',
  },
  {
    icon: HiBolt,
    title: '2. Employers Publish For Free',
    desc: 'Verified hiring desks post unlimited opportunities with ₹0 / $0 subscription fees.',
  },
  {
    icon: HiShieldCheck,
    title: '3. High-Signal, Direct Hires',
    desc: 'Fewer irrelevant resumes, instant email alerts, and direct communication with candidates.',
  },
];

export function RecruiterNoSubscription({ onGetStarted }: RecruiterNoSubscriptionProps) {
  const [teamPreset, setTeamPreset] = useState<TeamPresetKey>('inhouse');
  const [rolesPerMonth, setRolesPerMonth] = useState<number>(4);
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [panelTab, setPanelTab] = useState<PanelTab>('breakdown');

  const activePreset = TEAM_PRESETS.find((t) => t.key === teamPreset) ?? TEAM_PRESETS[0];

  // Illustrative quarterly savings vs typical job board sponsored slots (3 months)
  const typicalPerRole = currency === 'INR' ? 12000 : 199;
  const quarterlyTypicalCost = rolesPerMonth * 3 * typicalPerRole;
  const formattedTypicalCost =
    currency === 'INR'
      ? `₹${quarterlyTypicalCost.toLocaleString('en-IN')}`
      : `$${quarterlyTypicalCost.toLocaleString('en-US')}`;
  const formattedPerPostOld = currency === 'INR' ? '₹12,000/role' : '$199/role';

  const lineItems = [
    {
      label: `Vault Listings (${rolesPerMonth} roles/mo)`,
      marketPrice: formattedPerPostOld,
      gravitasPrice: 'FREE',
    },
    {
      label: 'Automated Subscriber Email Alerts',
      marketPrice: currency === 'INR' ? '₹8,500/mo' : '$129/mo',
      gravitasPrice: 'FREE',
    },
    {
      label: 'Stealth / Confidential Mode',
      marketPrice: currency === 'INR' ? 'Paid Add-on' : 'Paid Add-on',
      gravitasPrice: 'INCLUDED',
    },
    {
      label: 'Placement / Success Commission',
      marketPrice: '15% – 25% CTC',
      gravitasPrice: '0% FEE',
    },
  ];

  return (
    <section
      id="recruiter-no-subscription"
      className="scroll-mt-24 border-b border-[#E9E5DC] bg-[#FAF8F5] py-14 sm:py-20 dark:border-[#1E3557] dark:bg-[#051021]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <ScrollReveal>
          <div className="relative overflow-hidden rounded-3xl border border-[#D6952F]/45 bg-gradient-to-br from-[#05162E] via-[#061B36] to-[#0D2B52] text-white shadow-2xl">
            {/* Ambient Glows */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-[#D6952F]/15 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl"
            />

            <div className="relative z-10 grid grid-cols-1 items-stretch lg:grid-cols-12">
              {/* Left Column: High-Contrast Copy, Team Tabs & Interactive Volume Slider */}
              <div className="p-6 sm:p-9 lg:p-11 lg:col-span-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6952F] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#061B36] shadow-xs">
                      <HiSparkles className="h-3.5 w-3.5" />
                      No Subscription Needed
                    </span>

                    {/* Currency Quick Toggle */}
                    <div
                      className="inline-flex rounded-full border border-white/15 bg-white/[0.06] p-0.5 text-[11px] font-bold"
                      role="group"
                      aria-label="Savings currency"
                    >
                      {(['INR', 'USD'] as CurrencyCode[]).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setCurrency(code)}
                          className={`rounded-full px-2.5 py-1 transition cursor-pointer ${
                            currency === code
                              ? 'bg-[#D6952F] text-[#061B36]'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <h2 className="font-sans text-2xl sm:text-3xl lg:text-[2.35rem] font-extrabold leading-[1.15] text-white">
                    100% Free for Recruiters.{' '}
                    <span className="text-[#F0C27B]">No Plans Required.</span>
                  </h2>

                  <p className="text-xs sm:text-sm leading-relaxed text-[#CBD5E1]">
                    {activePreset.tagline} Candidates pay for curated Opportunity Vault access —
                    so verified employers post free forever.
                  </p>

                  {/* Interactive Team Selector Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1" role="tablist" aria-label="Recruiter profile">
                    {TEAM_PRESETS.map((preset) => {
                      const active = teamPreset === preset.key;
                      return (
                        <button
                          key={preset.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setTeamPreset(preset.key)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                            active
                              ? 'bg-white text-[#061B36] shadow-sm'
                              : 'border border-white/15 bg-white/[0.06] text-slate-200 hover:bg-white/[0.12]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Interactive Hiring Volume Slider */}
                  <div className="rounded-2xl border border-white/15 bg-white/[0.05] p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label htmlFor="recruiter-roles-slider" className="font-semibold text-slate-200">
                        Monthly Hiring Volume
                      </label>
                      <span className="rounded-full bg-[#D6952F]/20 px-2.5 py-0.5 font-extrabold text-[#F0C27B] border border-[#D6952F]/40">
                        {rolesPerMonth} {rolesPerMonth === 1 ? 'Role' : 'Roles'} / Month
                      </span>
                    </div>
                    <input
                      id="recruiter-roles-slider"
                      type="range"
                      min={1}
                      max={15}
                      value={rolesPerMonth}
                      onChange={(e) => setRolesPerMonth(Number(e.target.value))}
                      className="mt-3 w-full accent-[#D6952F] cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between text-[10px] font-medium text-slate-400">
                      <span>1 role</span>
                      <span>5 roles</span>
                      <span>10 roles</span>
                      <span>15+ roles</span>
                    </div>
                  </div>

                  {/* 4 Dynamic Glassmorphic Check Pills */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activePreset.perks.map((perk) => (
                      <div
                        key={perk}
                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs transition hover:border-[#D6952F]/40"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                          <HiCheck className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-medium text-slate-100">{perk}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Primary CTA */}
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-[#D3A24C] to-[#B8832F] px-6 py-3.5 text-xs sm:text-sm font-extrabold text-[#061B36] shadow-[0_12px_30px_-12px_rgba(200,148,62,0.75)] transition-all [@media(hover:hover)]:lg:hover:-translate-y-0.5 hover:brightness-105 cursor-pointer"
                  >
                    <span>Start Free Onboarding</span>
                    <HiArrowRight className="h-4 w-4" />
                    <span
                      aria-hidden="true"
                      className="btn-shine absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                    />
                  </button>
                  <span className="text-[11px] font-medium text-slate-300">
                    No credit card · Instant verification
                  </span>
                </div>
              </div>

              {/* Right Column: Interactive Comparator / Cost Receipt Card with Stock Photo Backdrop */}
              <div className="relative lg:col-span-6 border-t lg:border-t-0 lg:border-l border-white/10 flex items-center justify-center p-5 sm:p-8 lg:p-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=85"
                  alt="Zero-subscription cost calculation ledger"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#061B36]/80 via-[#061B36]/75 to-[#041022]/90"
                />

                {/* Interactive Frosted Receipt Card */}
                <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#F0C27B]/40 bg-[#08172E]/92 p-5 sm:p-6 shadow-2xl backdrop-blur-md">
                  {/* Card Tab Switcher */}
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D6952F]/20 text-[#F0C27B]">
                        <HiCurrencyDollar className="h-5 w-5" />
                      </span>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                        Recruiter Cost Ledger
                      </span>
                    </div>

                    <div className="inline-flex rounded-lg border border-white/15 bg-white/5 p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setPanelTab('breakdown')}
                        className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                          panelTab === 'breakdown'
                            ? 'bg-[#D6952F] text-[#061B36]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Cost Ledger
                      </button>
                      <button
                        type="button"
                        onClick={() => setPanelTab('model')}
                        className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                          panelTab === 'model'
                            ? 'bg-[#D6952F] text-[#061B36]'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Why Free?
                      </button>
                    </div>
                  </div>

                  {panelTab === 'breakdown' ? (
                    <div className="mt-4 space-y-3">
                      {lineItems.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{row.label}</p>
                            <p className="text-[10.5px] text-slate-400 line-through">
                              Typical portal: {row.marketPrice}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#86EFAC] border border-emerald-400/30">
                            {row.gravitasPrice}
                          </span>
                        </div>
                      ))}

                      {/* Dynamic Quarterly Savings Summary */}
                      <div className="mt-4 rounded-2xl border border-[#D6952F]/40 bg-gradient-to-r from-[#0B2344] to-[#112F59] p-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
                            Est. Quarterly Savings ({rolesPerMonth} roles/mo)
                          </p>
                          <p className="mt-0.5 text-lg sm:text-xl font-extrabold text-[#86EFAC]">
                            {formattedTypicalCost}+ Saved
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                            You Pay
                          </p>
                          <p className="text-2xl font-extrabold text-white">
                            {currency === 'INR' ? '₹0' : '$0'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {MODEL_PILLARS.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                          <div
                            key={pillar.title}
                            className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3"
                          >
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D6952F] text-[#061B36]">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div>
                              <h3 className="text-xs font-extrabold text-white">{pillar.title}</h3>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                                {pillar.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
