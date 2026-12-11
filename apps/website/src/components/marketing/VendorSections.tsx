'use client';

import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Country, State, City } from 'country-state-city';
import {
  HiOutlineBuildingOffice2,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlineBriefcase,
  HiOutlineShieldCheck,
  HiOutlineArrowRight,
  HiOutlinePhone,
  HiCheckCircle,
  HiOutlineClipboardDocumentCheck,
  HiOutlineChatBubbleBottomCenterText,
  HiChevronDown,
  HiXMark,
  HiCheck,
  HiOutlineEnvelope,
  HiOutlineLockClosed,
  HiOutlineExclamationTriangle,
  HiOutlineGlobeAlt,
  HiOutlineUser,
  HiOutlineMapPin,
  HiShieldCheck,
  HiPaperAirplane,
} from 'react-icons/hi2';
import { LuHandshake } from 'react-icons/lu';
import Eyebrow from '@/components/marketing/Eyebrow';
import HowItWorks, { type HowItWorksStep } from '@/components/marketing/HowItWorks';
import MobileInfiniteCarousel from '@/components/marketing/MobileInfiniteCarousel';
import {
  PRIMARY_PILL_ARROW_CLASS,
  PRIMARY_PILL_CTA_CLASS,
  SectionCtaFrame,
} from '@/components/marketing/SectionCta';
import { WORLD_MAP_PATHS } from '@/components/marketing/worldMapData';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import { scrollToAnchor } from '@/lib/scroll';
import { Button, useToast } from '@/components/ui';

// ══════════════════════════════════════════════════════════════════════════════════
// 1. VENDOR SERVICES & SOLUTIONS ARCHITECTURE
// ══════════════════════════════════════════════════════════════════════════════════
const VENDOR_SERVICES = [
  {
    icon: <HiOutlineBuildingOffice2 className="w-6 h-6 text-[#D6952F]" />,
    title: 'Enterprise Vendor Empanelment',
    tag: 'Procurement VMS',
    description:
      'Register directly into enterprise Vendor Management Systems across Fortune 500s and GCCs.',
    benefits: [
      'Official vendor onboarding drives',
      'Direct procurement manager details',
      'Clear compliance & eligibility rules',
    ],
  },
  {
    icon: <HiOutlineDocumentText className="w-6 h-6 text-[#D6952F]" />,
    title: 'RFP & Tender Opportunities',
    tag: 'Bidding Pipeline',
    description:
      'Early access to corporate staffing tenders, RFPs, and EOIs before public portals close.',
    benefits: [
      'Full scope & budget brackets',
      'Procurement submission deadlines',
      'Direct bidding email disclosures',
    ],
  },
  {
    icon: <HiOutlineUserGroup className="w-6 h-6 text-[#D6952F]" />,
    title: 'Contingent Staffing & RPO',
    tag: 'Volume Scale',
    description:
      'Volume requisitions and contracts for contingent workforce, contract-to-hire, and RPO delivery.',
    benefits: [
      'High-velocity tech & ops roles',
      'Flexible payroll & contract terms',
      'Continuous Staffing Requirements',
    ],
  },
  {
    icon: <HiOutlineBriefcase className="w-6 h-6 text-[#D6952F]" />,
    title: 'Retained Executive Search',
    tag: 'C-Suite & Board',
    description:
      'Confidential Leadership Search Opportunities from boards and CHROs seeking boutique search partners.',
    benefits: [
      'Exclusive CXO & Director Search Opportunities',
      'Zero intermediary agency markups',
      'Direct client interview routing',
    ],
  },
];

function VendorServiceCard({ service: s }: { service: (typeof VENDOR_SERVICES)[number] }) {
  const sweepId = useId();

  return (
    <div className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[24px] border border-[#E4D3B2] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF9] to-[#FAF4E8] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C8943E] shadow-[0_14px_34px_-14px_rgba(6,27,54,0.14),0_4px_14px_-6px_rgba(200,148,62,0.16)] hover:shadow-[0_24px_48px_-16px_rgba(200,148,62,0.3)] dark:border-[#243E63] dark:from-[#0E2240] dark:via-[#0C1E38] dark:to-[#081529]">
      {/* Subtle Top-Left Warm Metallic Rim Gleam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-3 h-[2px] w-16 rounded-full bg-gradient-to-r from-[#E6BD6A]/75 via-[#F3D89A]/35 to-transparent"
      />

      {/* Signature Bottom-Right Curved Metallic Gold Corner Foil Sweep */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 72"
        className="pointer-events-none absolute right-0 bottom-0 h-[72px] w-[180px]"
        fill="none"
      >
        <defs>
          <linearGradient id={sweepId} x1="15%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E6BD6A" stopOpacity="0" />
            <stop offset="38%" stopColor="#D69C38" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#9E6A18" stopOpacity="0.98" />
            <stop offset="86%" stopColor="#E9C26D" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#F5DC9C" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M 10 71 C 85 71 132 70 156 67 C 169 65.5 175.5 58 177.5 45 C 179 34 179.5 18 179.5 2 L 180 2 L 180 50 C 180 62.5 170 72 156 72 L 10 72 Z"
          fill={`url(#${sweepId})`}
        />
      </svg>

      {/* Subtle Hover Warm Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-10 h-28 w-28 rounded-full bg-[#D6952F]/12 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
      />

      <div className="relative z-10">
        {/* Header row: Deep Midnight-Navy Square Icon + Warm Cream Pill Tag */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[15px] bg-gradient-to-br from-[#0B2344] via-[#061830] to-[#030D1B] text-[#E8B858] ring-1 ring-inset ring-[#C8943E]/40 shadow-[0_6px_14px_-4px_rgba(6,27,54,0.35)] transition-transform duration-300 group-hover:scale-105">
            {s.icon}
          </div>
          <span className="rounded-full bg-[#F7E7C4] px-3.5 py-1.5 text-[11.5px] font-semibold tracking-[0.01em] text-[#2D2A24] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
            {s.tag}
          </span>
        </div>

        <h3 className="font-serif-heading text-[1.28rem] font-bold leading-[1.22] tracking-[-0.01em] text-[#061B36] transition-colors group-hover:text-[#9A6719] dark:text-white dark:group-hover:text-[#F0C27B] mb-2.5">
          {s.title}
        </h3>
        <p className="text-[0.87rem] leading-[1.52] text-[#3B485B] dark:text-[#AEB9D6] mb-5">
          {s.description}
        </p>
      </div>

      <div className="relative z-10 pt-4">
        {/* Soft Fading Divider Hairline */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-[#EFE8D8]/35 via-[#DFD1B4] to-[#EFE8D8]/35 dark:from-transparent dark:via-white/15 dark:to-transparent"
        />
        <span className="mb-3 block text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#061B36] dark:text-[#CBD5E1]">
          Key Highlights
        </span>
        <ul className="space-y-2.5">
          {s.benefits.map((b, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 text-[0.83rem] font-medium leading-[1.42] text-[#283548] dark:text-[#D8E1F2]"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#DFAD49] to-[#B78024] text-white shadow-[0_2px_5px_-1px_rgba(183,128,36,0.4)]"
              >
                <HiCheck className="h-2.5 w-2.5 stroke-[2.8]" />
              </span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function VendorServicesSection() {
  return (
    <section
      id="vendor-services"
      className="relative overflow-hidden border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-10 sm:py-12 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]"
    >
      {/* Subtle Top Dotted World Map Watermark (Left & Right Corners) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[340px] opacity-45 dark:opacity-15"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 95% 75% at 50% 28%, rgba(0,0,0,0.45) 15%, rgba(0,0,0,0.95) 68%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 95% 75% at 50% 28%, rgba(0,0,0,0.45) 15%, rgba(0,0,0,0.95) 68%, transparent 100%)',
        }}
      >
        <svg viewBox="0 0 1000 500" className="h-full w-full" preserveAspectRatio="xMidYMin slice">
          <defs>
            <pattern id="vendor-world-dots" width="5" height="5" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.25" fill="#94A3B8" />
            </pattern>
          </defs>
          {WORLD_MAP_PATHS.map((p) => (
            <path key={p.n} d={p.d} fill="url(#vendor-world-dots)" />
          ))}
        </svg>
      </div>

      {/* Subtle Gold Corridor Curves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-6 h-48 w-full opacity-45 dark:opacity-20"
      >
        <path
          d="M-40,150 Q380,45 960,120 T1480,60"
          fill="none"
          stroke="#D6952F"
          strokeWidth="1"
          strokeOpacity="0.45"
        />
        <path
          d="M920,180 Q1180,20 1480,140"
          fill="none"
          stroke="#C8943E"
          strokeWidth="1"
          strokeOpacity="0.35"
        />
      </svg>

      {/* Bottom Skyline Backdrop (Vendor-exclusive USA/Bridge Skyline Watermark) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 overflow-hidden"
        style={{
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.9) 25%, transparent 100%)',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.9) 25%, transparent 100%)',
        }}
      >
        <img
          src="/images/recruiter_city_usa.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-bottom opacity-[0.22] grayscale contrast-125 dark:opacity-[0.14]"
        />
      </div>

      {/* Bottom Sweeping Deep-Navy & Metallic Gold Waves */}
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

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-5">
        <ScrollReveal className="mx-auto mb-8 sm:mb-10 max-w-2xl text-center">
          <Eyebrow align="center" className="mb-3">
            VENDOR SOLUTIONS
          </Eyebrow>
          <h2 className="mt-2 font-serif-heading text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B36] sm:text-[2.75rem] dark:text-white">
            Recruitment Vendor &amp;
            <span className="block text-[#B8893A] dark:text-[#F0C27B]">Staffing Services</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
            From boutique search firms to high-volume staffing and RPO agencies — connect directly
            with hiring enterprises.
          </p>
        </ScrollReveal>

        <MobileInfiniteCarousel
          items={VENDOR_SERVICES}
          getKey={(s) => s.title}
          durationSeconds={24}
          className="md:hidden -mx-4"
          itemClassName="w-[292px] shrink-0 pr-4 flex"
          ariaLabel="Recruitment vendor services"
          renderItem={(service) => <VendorServiceCard service={service} />}
        />

        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {VENDOR_SERVICES.map((s, idx) => (
            <ScrollReveal key={s.title} delay={idx * 90} className="h-full">
              <VendorServiceCard service={s} />
            </ScrollReveal>
          ))}
        </div>

        {/* Bottom Centered Dark-Navy Gold-Trimmed Pill CTA */}
        <SectionCtaFrame className="mt-8 sm:mt-10">
          <button
            type="button"
            onClick={() => scrollToAnchor('free-preview')}
            className={PRIMARY_PILL_CTA_CLASS}
          >
            <span>Explore Our Vendor Solutions</span>
            <HiOutlineArrowRight className={PRIMARY_PILL_ARROW_CLASS} aria-hidden="true" />
          </button>
        </SectionCtaFrame>
      </div>
    </section>
  );
}

// ══════════════════════════════════════════════════════════════════════════════════
// 2. VENDOR ONBOARDING & EMPANELMENT 4-STEP PROCESS
// ══════════════════════════════════════════════════════════════════════════════════
const ONBOARDING_STEPS: HowItWorksStep[] = [
  {
    num: '01',
    tag: 'Opportunity Discovery',
    title: 'Discover Active Requirements',
    description:
      'Browse live empanelment notices, staffing tenders, and RFPs by sector and region.',
  },
  {
    num: '02',
    tag: 'Direct Contacts',
    title: 'Unlock Direct Contacts',
    description:
      'Subscribe to unlock procurement emails, official submission rules, and budget details.',
  },
  {
    num: '03',
    tag: 'Zero Commission',
    title: 'Submit Agency Proposals',
    description:
      'Reach corporate TA heads and procurement teams directly with zero platform markups.',
  },
  {
    num: '04',
    tag: 'MSA & Execution',
    title: 'Empanel & Execute',
    description:
      'Finalize MSA or SLA vendor agreements and supply talent directly to hiring leaders.',
  },
];

const ONBOARDING_CARD_IMAGES = [
  '/images/vendor_slide_rfp.jpg',
  '/images/vendor_slide_empanelment.jpg',
  '/images/vendor_slide_tender_board.jpg',
  '/images/vendor_slide_search.jpg',
];

export function VendorProcessSection() {
  return (
    <HowItWorks
      id="vendor-process"
      eyebrow="HOW IT WORKS"
      title="The Vendor Empanelment Process"
      subtitle="Four direct steps for staffing agencies to bypass gatekeepers and sign verified corporate vendor agreements."
      steps={ONBOARDING_STEPS}
      cardImages={ONBOARDING_CARD_IMAGES}
      showBackwardsAnchor={false}
      showCta={true}
      ctaLabel="Explore Vendor Plans"
      ctaHref="#plans"
    />
  );
}

// ══════════════════════════════════════════════════════════════════════════════════
// 3. VENDOR VALUE COMPARISON (TRADITIONAL VS GRAVITAS EDGE)
// ══════════════════════════════════════════════════════════════════════════════════
const TRADITIONAL_POINTS = [
  {
    icon: 'mail' as const,
    text: 'Cold LinkedIn InMails and emails with sub-2% reply rates.',
  },
  {
    icon: 'lock' as const,
    text: 'Blocked by gatekeepers with locked vendor lists.',
  },
  {
    icon: 'alert' as const,
    text: 'Missed RFP and tender deadlines across scattered boards.',
  },
  {
    icon: 'briefcase' as const,
    text: 'Heavy intermediary brokerage cuts and platform fees.',
  },
];

const GRAVITAS_POINTS = [
  {
    icon: 'building' as const,
    lead: 'Funded Corporate Requirements',
    text: 'Reach enterprises running active vendor onboarding and RFPs.',
  },
  {
    icon: 'phone' as const,
    lead: 'Unmasked Procurement Contacts',
    text: 'Direct emails and phone numbers for corporate decision-makers.',
  },
  {
    icon: 'target' as const,
    lead: 'Zero Placement Cut',
    text: 'Keep 100% of your agency billings and client revenue.',
  },
  {
    icon: 'globe' as const,
    lead: 'Multi-Region Scope',
    text: 'Coverage across India, UAE & GCC, UK, and global hubs.',
  },
];

function TraditionalPointIcon({ kind }: { kind: (typeof TRADITIONAL_POINTS)[number]['icon'] }) {
  switch (kind) {
    case 'mail':
      return <HiOutlineEnvelope className="h-[18px] w-[18px]" aria-hidden="true" />;
    case 'lock':
      return <HiOutlineLockClosed className="h-[18px] w-[18px]" aria-hidden="true" />;
    case 'alert':
      return <HiOutlineExclamationTriangle className="h-[18px] w-[18px]" aria-hidden="true" />;
    case 'briefcase':
      return <HiOutlineBriefcase className="h-[18px] w-[18px]" aria-hidden="true" />;
  }
}

function GravitasPointIcon({ kind }: { kind: (typeof GRAVITAS_POINTS)[number]['icon'] }) {
  switch (kind) {
    case 'building':
      return <HiOutlineBuildingOffice2 className="h-[18px] w-[18px]" aria-hidden="true" />;
    case 'phone':
      return <HiOutlinePhone className="h-[18px] w-[18px]" aria-hidden="true" />;
    case 'globe':
      return <HiOutlineGlobeAlt className="h-[18px] w-[18px]" aria-hidden="true" />;
    case 'target':
      return (
        <svg
          className="h-[18px] w-[18px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.25" fill="currentColor" />
          <path d="M19.5 4.5L13 11" />
          <path d="M16.5 4.5h3v3" />
        </svg>
      );
  }
}

export function VendorComparisonSection() {
  return (
    <section className="relative overflow-hidden border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-10 sm:py-12 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]">
      <div className="relative z-10 mx-auto max-w-[1140px] px-4 sm:px-6">
        <ScrollReveal className="mx-auto max-w-2xl text-center mb-8 sm:mb-10">
          <Eyebrow align="center" className="mb-3">
            WHY CHOOSE GRAVITAS EDGE
          </Eyebrow>
          <h2 className="mt-2 font-serif-heading text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B36] sm:text-[2.75rem] dark:text-white">
            Why Staffing Agencies Choose
            <span className="block text-[#B8893A] dark:text-[#F0C27B]">Gravitas Edge</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
            Skip cold outreach and connect directly with companies holding active recruitment
            budgets.
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-3.5 h-[2px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#C8943E] to-transparent"
          />
        </ScrollReveal>

        <div className="mx-auto grid max-w-[960px] grid-cols-1 items-stretch gap-5 md:grid-cols-[1fr_auto_1fr] md:gap-4">
          {/* Left Card: Traditional Business Development */}
          <ScrollReveal direction="left" delay={80} className="h-full">
            <div className="flex h-full flex-col rounded-[22px] border border-[#E6DFD2] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF9] to-[#FAF6EE] p-6 sm:p-7 shadow-[0_14px_34px_-16px_rgba(6,27,54,0.12)] dark:border-white/10 dark:from-[#10223D] dark:via-[#0D1E37] dark:to-[#0A182D]">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FAD2CC] text-xl font-extrabold text-[#D93829] dark:bg-red-500/20 dark:text-red-300"
                  >
                    !
                  </span>
                  <h3 className="font-serif-heading text-[1.22rem] sm:text-[1.32rem] font-bold leading-[1.16] text-[#061B36] dark:text-white">
                    Traditional
                    <span className="block">Business Development</span>
                  </h3>
                </div>
                <span className="shrink-0 rounded-full bg-[#FAD2CC]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#C62F24] dark:bg-red-500/20 dark:text-red-300">
                  LOW YIELD
                </span>
              </div>

              <ul className="divide-y divide-[#EFEAE0] dark:divide-white/10">
                {TRADITIONAL_POINTS.map((point) => (
                  <li
                    key={point.text}
                    className="flex items-center gap-3.5 py-3.5 first:pt-2.5 last:pb-1"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDF1F8] text-[#1E2F4D] dark:bg-white/10 dark:text-[#CBD5E1]">
                      <TraditionalPointIcon kind={point.icon} />
                    </span>
                    <span className="text-[13.5px] leading-[1.45] text-[#283548] dark:text-[#CBD5E1]">
                      {point.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {/* Center Circular Arrow Connector */}
          <div className="relative hidden md:flex items-center justify-center px-0.5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#DFCEA8] dark:bg-[#C8943E]/30"
            />
            <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#D4A64E] bg-[#FFFDF8] text-[#061B36] shadow-[0_6px_18px_-6px_rgba(200,148,62,0.45)] dark:border-[#C8943E]/60 dark:bg-[#0C1E38] dark:text-[#F0C27B]">
              <HiOutlineArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>
          </div>

          {/* Right Card: Gravitas Edge Vendor Access */}
          <ScrollReveal direction="right" delay={140} className="h-full">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[22px] border-[1.5px] border-[#D8A54B] bg-gradient-to-br from-[#081F3E] via-[#05152C] to-[#030D1E] p-6 sm:p-7 text-white shadow-[0_22px_50px_-14px_rgba(6,27,54,0.45),0_8px_24px_-8px_rgba(214,149,47,0.32)]">
              {/* Subtle Gold Rim Corner Specular Glows */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 left-12 h-16 w-28 rounded-full bg-[#F6D58A]/25 blur-xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 right-12 h-16 w-28 rounded-full bg-[#F6D58A]/20 blur-xl"
              />

              <div className="relative z-10 mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 48 48"
                      className="h-full w-full text-[#E8B858]"
                    >
                      <polygon
                        points="16,3 32,3 45,16 45,32 32,45 16,45 3,32 3,16"
                        fill="#081E3B"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                    <HiOutlineUserGroup
                      className="absolute h-6 w-6 text-[#E8B858]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-serif-heading text-[1.22rem] sm:text-[1.32rem] font-bold leading-[1.16] text-white">
                    Gravitas Edge
                    <span className="block">Vendor Access</span>
                  </h3>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#F0C673] to-[#DA9F38] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-[#061B36] shadow-[0_4px_12px_-3px_rgba(240,194,123,0.45)]">
                  <HiCheck className="h-3 w-3 stroke-[2.8]" aria-hidden="true" />
                  <span>RECOMMENDED</span>
                </span>
              </div>

              <ul className="relative z-10 divide-y divide-white/10">
                {GRAVITAS_POINTS.map((point) => (
                  <li
                    key={point.lead}
                    className="flex items-center gap-3.5 py-3.5 first:pt-2.5 last:pb-1"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4A446]/70 bg-[#0A2242] text-[#E8B858]">
                      <GravitasPointIcon kind={point.icon} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-bold leading-snug text-[#ECC268]">
                        {point.lead}
                      </p>
                      <p className="mt-0.5 text-[12.5px] leading-[1.4] text-[#D8E1EE]">
                        {point.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>

        {/* Bottom Centered Dark-Navy Gold-Trimmed Pill CTA */}
        <div className="mt-8 sm:mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => scrollToAnchor('plans')}
            className={PRIMARY_PILL_CTA_CLASS}
          >
            <span>View Vendor Plans</span>
            <HiOutlineArrowRight className={PRIMARY_PILL_ARROW_CLASS} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

/** Custom searchable combobox: single input acts as both selected display and live search bar. */
function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Search or select...',
  disabled = false,
  allowClear = false,
  required = false,
  leftIcon,
}: {
  options: SelectOption[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  required?: boolean;
  leftIcon?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value) || null,
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const inputValue = open ? query : selectedOption?.label || '';
  const inputPlaceholder = open
    ? selectedOption
      ? `Search (current: ${selectedOption.label})...`
      : placeholder
    : placeholder;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
          >
            {leftIcon}
          </span>
        )}
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          required={required && !value}
          value={inputValue}
          placeholder={inputPlaceholder}
          onFocus={() => {
            if (disabled) return;
            setOpen(true);
            setQuery('');
          }}
          onClick={() => {
            if (disabled) return;
            if (!open) {
              setOpen(true);
              setQuery('');
            }
          }}
          onChange={(e) => {
            if (!open) setOpen(true);
            setQuery(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              setQuery('');
            } else if (e.key === 'Enter' && open && filteredOptions.length > 0) {
              e.preventDefault();
              onChange(filteredOptions[0].value);
              setOpen(false);
              setQuery('');
            }
          }}
          className={`w-full truncate rounded-xl border bg-white py-2.5 text-[13px] text-[#061B36] placeholder:text-[11.5px] xl:placeholder:text-[12.5px] placeholder:text-[#7B8798] transition-all focus:border-[#C8943E] focus:outline-none focus:ring-2 focus:ring-[#C8943E]/20 dark:bg-[#08172E] dark:text-white dark:placeholder:text-[#7E91B0] disabled:cursor-not-allowed disabled:opacity-55 ${
            leftIcon ? 'pl-9' : 'pl-3.5'
          } ${allowClear && value ? 'pr-13' : 'pr-8'} ${
            open
              ? 'border-[#C8943E] ring-2 ring-[#C8943E]/20'
              : 'border-[#E5DEC9] dark:border-[#243E63]'
          }`}
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {allowClear && value && !disabled && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                setQuery('');
              }}
              aria-label="Clear selection"
              className="rounded-md p-1 text-content-muted hover:bg-surface-muted hover:text-content transition-colors"
            >
              <HiXMark className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (disabled) return;
              setOpen((prev) => !prev);
              setQuery('');
            }}
            aria-label="Toggle dropdown"
            className="rounded-md p-1 text-content-muted hover:text-content transition-colors disabled:pointer-events-none"
          >
            <HiChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180 text-[#D6952F]' : ''}`}
            />
          </button>
        </div>
      </div>

      {open && !disabled && (
        <ul
          role="listbox"
          className="absolute z-30 mt-1.5 max-h-60 w-full overflow-y-auto scrollbar-navy-gold rounded-xl border border-[#DFC798] bg-white p-1.5 shadow-xl dark:border-[#1E3557] dark:bg-[#0C1E38]"
        >
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2.5 text-center text-xs text-content-muted">
              No matching results
            </li>
          ) : (
            filteredOptions.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      onChange(opt.value);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? 'bg-[#D6952F]/15 font-semibold text-[#9C6424] dark:text-[#F0C27B]'
                        : 'text-[#061B36] hover:bg-[#FAF5EA] dark:text-white dark:hover:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <HiCheck className="h-4 w-4 shrink-0 text-[#D6952F]" />}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════════
// 4. DEDICATED VENDOR PARTNERSHIP ENQUIRY FORM
// ══════════════════════════════════════════════════════════════════════════════════
export function VendorEnquirySection() {
  const { showToast } = useToast();
  const agencyInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    agencyName: '',
    contactName: '',
    workEmail: '',
    phone: '',
    specialization: 'TECH_STAFFING',
    countryCode: 'IN',
    stateCode: '',
    cityName: '',
    message: '',
  });

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(
    () => (formData.countryCode ? State.getStatesOfCountry(formData.countryCode) : []),
    [formData.countryCode],
  );
  const cities = useMemo(
    () =>
      formData.countryCode && formData.stateCode
        ? City.getCitiesOfState(formData.countryCode, formData.stateCode)
        : [],
    [formData.countryCode, formData.stateCode],
  );

  const SPECIALIZATION_LABELS: Record<string, string> = {
    TECH_STAFFING: 'IT & Technology Staffing',
    EXECUTIVE_SEARCH: 'Retained Executive Search',
    BFSI_FINANCE: 'BFSI & Corporate Finance',
    HEALTHCARE_PHARMA: 'Healthcare & Life Sciences',
    ENGINEERING_MANUF: 'Engineering & Manufacturing',
    GENERAL_RPO: 'General Staffing & RPO',
  };

  const buildEnquiryMessage = () => {
    const specText = SPECIALIZATION_LABELS[formData.specialization] || formData.specialization;
    const countryName =
      Country.getCountryByCode(formData.countryCode)?.name || formData.countryCode;
    const stateName = formData.stateCode
      ? State.getStateByCodeAndCountry(formData.stateCode, formData.countryCode)?.name
      : '';

    return [
      `*RECRUITMENT VENDOR PARTNERSHIP ENQUIRY*`,
      `Gravitas Edge Consulting`,
      `----------------------------------------`,
      `Dear Team,`,
      ``,
      `I am writing to enquire about a recruitment vendor partnership with Gravitas Edge Consulting. Please find our details below.`,
      ``,
      `*Agency Name:* ${formData.agencyName.trim()}`,
      `*Contact Person:* ${formData.contactName.trim()}`,
      `*Work Email:* ${formData.workEmail.trim()}`,
      `*Phone / WhatsApp:* ${formData.phone.trim() || 'Not specified'}`,
      `*Specialization:* ${specText}`,
      `*Country:* ${countryName || 'Not specified'}`,
      `*State:* ${stateName || 'Not specified'}`,
      `*City:* ${formData.cityName || 'Not specified'}`,
      formData.message.trim() ? `*Partnership Note:* ${formData.message.trim()}` : null,
      ``,
      `We look forward to your response and the opportunity to work together.`,
      ``,
      `Regards,`,
      `${formData.contactName.trim()}`,
      `${formData.agencyName.trim()}`,
      `----------------------------------------`,
      `Sent via Recruitment Vendor Portal`,
    ]
      .filter((line) => line !== null)
      .join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.agencyName || !formData.contactName || !formData.workEmail) {
      showToast('Please fill out all required fields.', 'error');
      return;
    }

    setLoading(true);
    try {
      // 1. Format clean, formal corporate WhatsApp message
      const waMessage = buildEnquiryMessage();

      // 2. Automatically copy message to clipboard as safe backup
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(waMessage);
        }
      } catch {
        // clipboard access might be restricted in some iframes, safe to ignore
      }

      // 3. Detect mobile vs desktop:
      // On desktop, directly loading web.whatsapp.com/send pre-populates the input without
      // the api.whatsapp.com redirect stripping the text parameter.
      const isMobile =
        typeof window !== 'undefined' &&
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

      const encoded = encodeURIComponent(waMessage);
      const whatsappUrl = isMobile
        ? `https://wa.me/918448714760?text=${encoded}`
        : `https://web.whatsapp.com/send?phone=918448714760&text=${encoded}`;

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      setSubmitted(true);
      showToast('Opening WhatsApp with your enquiry...', 'success');
    } catch {
      showToast('Failed to open WhatsApp. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const focusForm = () => {
    agencyInputRef.current?.focus();
    agencyInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section
      id="vendor-enquiry"
      className="relative border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-10 sm:py-12 scroll-mt-16 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]"
    >
      <div className="mx-auto max-w-[1300px] px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Header Text + Rounded Pill Feature Cards + Desk Strip */}
          <div className="lg:col-span-5 text-center lg:text-left">
            <ScrollReveal direction="left">
              <div className="mb-3 max-w-md mx-auto lg:mx-0">
                <Eyebrow align="center">PARTNER ENQUIRY</Eyebrow>
              </div>
              <h2 className="mt-2 font-serif-heading text-[1.95rem] font-bold leading-[1.1] tracking-[-0.02em] text-[#061B36] sm:text-[2.2rem] xl:text-[2.45rem] dark:text-white">
                <span className="block sm:whitespace-nowrap">Recruitment Vendor &amp;</span>
                <span className="block text-[#B8893A] dark:text-[#F0C27B]">Partner Enquiry</span>
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#475569] max-w-md mx-auto lg:mx-0 dark:text-[#AEB9D6]">
                Need enterprise multi-seat access, bulk accounts, or custom opportunity alerts?
              </p>

              {/* Stacked Rounded Highlight Cards matching Reference */}
              <div className="mt-6 space-y-3.5 text-left">
                {[
                  {
                    icon: <HiOutlineBuildingOffice2 className="h-5 w-5 text-[#E8B858]" />,
                    title: 'Enterprise & Bulk Agency Access',
                    desc: 'Multi-seat plans and dedicated support for staffing firms.',
                  },
                  {
                    icon: <HiOutlineShieldCheck className="h-5 w-5 text-[#E8B858]" />,
                    title: 'Verified VMS & RFP Opportunities',
                    desc: 'Direct empanelment notices across India, UAE/GCC & UK.',
                  },
                  {
                    icon: (
                      <HiOutlineChatBubbleBottomCenterText className="h-5 w-5 text-[#E8B858]" />
                    ),
                    title: 'Instant WhatsApp Partnership Desk',
                    desc: 'Send your structured agency brief directly to onboarding.',
                  },
                ].map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={focusForm}
                    className="group flex w-full items-center gap-3.5 rounded-[20px] border border-[#E5D7BC] bg-gradient-to-r from-[#FFFFFF] via-[#FFFDF8] to-[#FAF4E8] px-4 py-3.5 text-left shadow-[0_8px_22px_-12px_rgba(6,27,54,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C8943E] hover:shadow-[0_14px_30px_-14px_rgba(200,148,62,0.28)] cursor-pointer dark:border-[#243E63] dark:from-[#102443] dark:to-[#0B1C35]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#0B2344] to-[#041226] ring-1 ring-[#C8943E]/45 transition-transform duration-200 group-hover:scale-105">
                      {item.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif-heading text-[14.5px] font-bold leading-snug text-[#061B36] transition-colors group-hover:text-[#9A6719] dark:text-white dark:group-hover:text-[#F0C27B]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-[12px] leading-snug text-[#475569] dark:text-[#AEB9D6]">
                        {item.desc}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DFC798] bg-[#FCF9F1] text-[#061B36] transition-all duration-200 group-hover:border-[#C8943E] group-hover:translate-x-0.5 dark:border-[#C8943E]/40 dark:bg-[#08172E] dark:text-[#F0C27B]"
                    >
                      <HiOutlineArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                ))}
              </div>

              {/* Direct Desk Metadata Pill Strip */}
              <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-between gap-2.5 rounded-full border border-[#DFC07C] bg-white px-4 py-2.5 text-[11px] xl:text-xs font-semibold text-[#061B36] shadow-[0_6px_16px_-10px_rgba(6,27,54,0.1)] dark:border-[#C8943E]/40 dark:bg-[#0C1E38] dark:text-white">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <HiOutlinePhone className="h-4 w-4 shrink-0 text-[#C8943E]" aria-hidden="true" />
                  <span>WhatsApp Desk: +91 84487 14760</span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-4 w-px bg-[#DFC07C]/80 dark:bg-white/15"
                />
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span
                    aria-hidden="true"
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      className="h-2.5 w-2.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 4v4l2.5 1.5" />
                    </svg>
                  </span>
                  <span>Response SLA: Under 24 Hours</span>
                </span>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Metallic Gold Foil Frame + Navy-Header Enquiry Form Card */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="right" delay={100}>
              <div className="rounded-[24px] bg-gradient-to-br from-[#EDD18E] via-[#C8943E] to-[#E6C071] p-[1.5px] shadow-[0_24px_54px_-18px_rgba(6,27,54,0.18),0_10px_28px_-10px_rgba(200,148,62,0.28)] dark:from-[#D6952F]/70 dark:via-[#9E6A18]/70 dark:to-[#F0C27B]/60">
                <div className="rounded-[22.5px] bg-gradient-to-b from-[#FFFEFB] to-[#FAF6EC] dark:from-[#0C1E38] dark:to-[#08172E]">
                  {/* Top Navy Header Banner with Gold Handshake Crest */}
                  <div className="flex items-center gap-4 sm:gap-5 rounded-t-[22px] border-b border-[#C8943E]/45 bg-gradient-to-r from-[#071D3B] via-[#0B264A] to-[#061933] px-6 py-4 sm:px-7 sm:py-4.5">
                    <div className="flex h-12 w-12 sm:h-13 sm:w-13 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#E6B85C] bg-[#082040] text-[#E8B858] ring-4 ring-[#E6B85C]/10">
                      <LuHandshake className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                    </div>
                    <div aria-hidden="true" className="hidden sm:block h-10 w-px bg-[#D8A54B]/55" />
                    <div>
                      <h3 className="font-serif-heading text-[1.4rem] sm:text-[1.6rem] font-bold leading-tight text-white">
                        Send Your Enquiry
                      </h3>
                      <p className="mt-0.5 text-xs sm:text-[13px] text-[#D2DBE8]">
                        Our team will get back to you within 24 hours.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-b-[22px] p-5 sm:px-7 sm:py-6">
                    {submitted ? (
                      <div className="text-center py-8">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 mb-4">
                          <HiCheckCircle className="h-8 w-8" />
                        </div>
                        <h4 className="font-serif-heading text-xl font-bold text-content mb-2">
                          Thank you for your enquiry!
                        </h4>
                        <p className="text-content-muted max-w-md mx-auto text-sm leading-relaxed mb-6">
                          We have prepared your agency details for{' '}
                          <strong>{formData.agencyName}</strong>. If WhatsApp did not open
                          automatically, click below to open your chat.
                        </p>

                        <div className="flex flex-wrap justify-center gap-3 mb-6">
                          <a
                            href={`https://web.whatsapp.com/send?phone=918448714760&text=${encodeURIComponent(
                              buildEnquiryMessage(),
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-bold shadow-md transition-colors"
                          >
                            <HiOutlineChatBubbleBottomCenterText className="h-4 w-4" />
                            <span>Open WhatsApp Web</span>
                          </a>

                          <a
                            href={`https://wa.me/918448714760?text=${encodeURIComponent(
                              buildEnquiryMessage(),
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-xl bg-[#061B36] hover:bg-[#0A2548] text-white px-5 py-2.5 text-sm font-semibold border border-white/10 transition-colors"
                          >
                            <HiOutlinePhone className="h-4 w-4" />
                            <span>Open WhatsApp Mobile / App</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(buildEnquiryMessage());
                              showToast('Enquiry message copied to clipboard!', 'success');
                            }}
                            className="inline-flex items-center gap-2 rounded-xl bg-surface hover:bg-surface-muted text-content border border-line px-5 py-2.5 text-sm font-semibold transition-colors"
                          >
                            <HiOutlineClipboardDocumentCheck className="h-4 w-4" />
                            <span>Copy Message</span>
                          </button>
                        </div>

                        <Button
                          variant="outline"
                          onClick={() => {
                            setSubmitted(false);
                            setFormData({
                              agencyName: '',
                              contactName: '',
                              workEmail: '',
                              phone: '',
                              specialization: 'TECH_STAFFING',
                              countryCode: 'IN',
                              stateCode: '',
                              cityName: '',
                              message: '',
                            });
                          }}
                        >
                          Submit Another Enquiry
                        </Button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              Agency / Firm Name <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
                              >
                                <HiOutlineBuildingOffice2 className="h-4 w-4" />
                              </span>
                              <input
                                ref={agencyInputRef}
                                type="text"
                                required
                                placeholder="e.g. Apex Talent Partners"
                                value={formData.agencyName}
                                onChange={(e) =>
                                  setFormData({ ...formData, agencyName: e.target.value })
                                }
                                className="w-full rounded-xl border border-[#E5DEC9] bg-white py-2.5 pl-9 pr-3.5 text-[13px] text-[#061B36] placeholder:text-[12.5px] placeholder:text-[#7B8798] transition-all focus:border-[#C8943E] focus:outline-none focus:ring-2 focus:ring-[#C8943E]/20 dark:border-[#243E63] dark:bg-[#08172E] dark:text-white dark:placeholder:text-[#7E91B0]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              Contact Person <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
                              >
                                <HiOutlineUser className="h-4 w-4" />
                              </span>
                              <input
                                type="text"
                                required
                                placeholder="e.g. Rahul Sharma"
                                value={formData.contactName}
                                onChange={(e) =>
                                  setFormData({ ...formData, contactName: e.target.value })
                                }
                                className="w-full rounded-xl border border-[#E5DEC9] bg-white py-2.5 pl-9 pr-3.5 text-[13px] text-[#061B36] placeholder:text-[12.5px] placeholder:text-[#7B8798] transition-all focus:border-[#C8943E] focus:outline-none focus:ring-2 focus:ring-[#C8943E]/20 dark:border-[#243E63] dark:bg-[#08172E] dark:text-white dark:placeholder:text-[#7E91B0]"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              Corporate Work Email <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
                              >
                                <HiOutlineEnvelope className="h-4 w-4" />
                              </span>
                              <input
                                type="email"
                                required
                                placeholder="rahul@apextalent.com"
                                value={formData.workEmail}
                                onChange={(e) =>
                                  setFormData({ ...formData, workEmail: e.target.value })
                                }
                                className="w-full rounded-xl border border-[#E5DEC9] bg-white py-2.5 pl-9 pr-3.5 text-[13px] text-[#061B36] placeholder:text-[12.5px] placeholder:text-[#7B8798] transition-all focus:border-[#C8943E] focus:outline-none focus:ring-2 focus:ring-[#C8943E]/20 dark:border-[#243E63] dark:bg-[#08172E] dark:text-white dark:placeholder:text-[#7E91B0]"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              Phone / WhatsApp (Optional)
                            </label>
                            <div className="relative">
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#475569] dark:text-[#94A3B8]"
                              >
                                <HiOutlinePhone className="h-4 w-4" />
                              </span>
                              <input
                                type="tel"
                                placeholder="+91 98765 43210"
                                value={formData.phone}
                                onChange={(e) =>
                                  setFormData({ ...formData, phone: e.target.value })
                                }
                                className="w-full rounded-xl border border-[#E5DEC9] bg-white py-2.5 pl-9 pr-3.5 text-[13px] text-[#061B36] placeholder:text-[12.5px] placeholder:text-[#7B8798] transition-all focus:border-[#C8943E] focus:outline-none focus:ring-2 focus:ring-[#C8943E]/20 dark:border-[#243E63] dark:bg-[#08172E] dark:text-white dark:placeholder:text-[#7E91B0]"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              Primary Specialization
                            </label>
                            <SearchableSelect
                              value={formData.specialization}
                              onChange={(val) =>
                                setFormData({ ...formData, specialization: val || 'TECH_STAFFING' })
                              }
                              placeholder="Search specialization..."
                              leftIcon={<HiOutlineBriefcase className="h-4 w-4" />}
                              options={Object.entries(SPECIALIZATION_LABELS).map(
                                ([val, label]) => ({
                                  value: val,
                                  label,
                                }),
                              )}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              Target Country <span className="text-red-500">*</span>
                            </label>
                            <SearchableSelect
                              required
                              value={formData.countryCode}
                              onChange={(val) =>
                                setFormData({
                                  ...formData,
                                  countryCode: val,
                                  stateCode: '',
                                  cityName: '',
                                })
                              }
                              placeholder="Search country..."
                              leftIcon={<HiOutlineGlobeAlt className="h-4 w-4" />}
                              options={countries.map((c) => ({
                                value: c.isoCode,
                                label: c.name,
                              }))}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              State
                            </label>
                            <SearchableSelect
                              allowClear
                              disabled={states.length === 0}
                              value={formData.stateCode}
                              onChange={(val) =>
                                setFormData({
                                  ...formData,
                                  stateCode: val,
                                  cityName: '',
                                })
                              }
                              placeholder={
                                states.length === 0
                                  ? 'No states available'
                                  : 'Select or search state (optional)'
                              }
                              leftIcon={<HiOutlineMapPin className="h-4 w-4" />}
                              options={states.map((s) => ({
                                value: s.isoCode,
                                label: s.name,
                              }))}
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                              City
                            </label>
                            <SearchableSelect
                              allowClear
                              disabled={cities.length === 0}
                              value={formData.cityName}
                              onChange={(val) => setFormData({ ...formData, cityName: val })}
                              placeholder={
                                !formData.stateCode
                                  ? 'Select state first'
                                  : cities.length === 0
                                    ? 'No cities available'
                                    : 'Search or select city (optional)'
                              }
                              leftIcon={<HiOutlineBuildingOffice2 className="h-4 w-4" />}
                              options={cities.map((city) => ({
                                value: city.name,
                                label: city.name,
                              }))}
                            />
                          </div>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-[12.5px] font-bold text-[#061B36] dark:text-[#E2E8F0]">
                            Partnership Note or Hiring Requirement
                          </label>
                          <div className="relative">
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-3 top-3 text-[#475569] dark:text-[#94A3B8]"
                            >
                              <HiOutlineDocumentText className="h-4 w-4" />
                            </span>
                            <textarea
                              rows={3}
                              placeholder="Tell us about your agency size, key client sectors, or specific corporate empanelment needs..."
                              value={formData.message}
                              onChange={(e) =>
                                setFormData({ ...formData, message: e.target.value })
                              }
                              className="w-full resize-none rounded-xl border border-[#E5DEC9] bg-white py-2.5 pl-9 pr-3.5 text-[13px] text-[#061B36] placeholder:text-[12.5px] placeholder:text-[#7B8798] transition-all focus:border-[#C8943E] focus:outline-none focus:ring-2 focus:ring-[#C8943E]/20 dark:border-[#243E63] dark:bg-[#08172E] dark:text-white dark:placeholder:text-[#7E91B0]"
                            />
                          </div>
                        </div>

                        <div className="pt-1.5">
                          <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#DFB356] bg-gradient-to-b from-[#0A2547] to-[#041226] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(6,27,54,0.48),0_4px_12px_-4px_rgba(200,148,62,0.35)] transition-all hover:-translate-y-0.5 hover:border-[#F0C27B] hover:shadow-[0_16px_32px_-10px_rgba(200,148,62,0.45)] disabled:opacity-60 cursor-pointer dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]"
                          >
                            <HiPaperAirplane
                              className="h-4 w-4 shrink-0 -rotate-12 text-[#F0C27B] dark:text-[#061B36]"
                              aria-hidden="true"
                            />
                            <span>
                              {loading ? 'Preparing WhatsApp…' : 'Send Enquiry on WhatsApp'}
                            </span>
                            <HiOutlineArrowRight
                              className="h-4 w-4 shrink-0 text-[#F0C27B] dark:text-[#061B36]"
                              aria-hidden="true"
                            />
                          </button>
                          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#475569] dark:text-[#AEB9D6]">
                            <HiShieldCheck
                              className="h-4 w-4 shrink-0 text-[#061B36] dark:text-[#F0C27B]"
                              aria-hidden="true"
                            />
                            <span>
                              Submitting will format your agency details and connect directly with
                              our WhatsApp partnership desk.
                            </span>
                          </p>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
