'use client';

import React, { useId } from 'react';
import { HiOutlineArrowRight, HiOutlineGlobeAlt, HiOutlineUserGroup } from 'react-icons/hi2';
import Eyebrow from '@/components/marketing/Eyebrow';
import ScrollReveal from '@/components/marketing/ScrollReveal';

interface AdvantageItem {
  id: 'contacts' | 'premarket' | 'mobility';
  tag: string;
  title: string;
  description: string;
  footerPill: string;
}

const ADVANTAGE_ITEMS: AdvantageItem[] = [
  {
    id: 'contacts',
    tag: 'DIRECT ROUTING',
    title: 'Direct Hiring Contacts',
    description:
      'Each opportunity includes verified hiring contact details — name, title, and email address — helping you inquire directly with the relevant hiring team.',
    footerPill: 'Europe, US & Global',
  },
  {
    id: 'premarket',
    tag: 'EARLY ACCESS',
    title: 'Pre-Market & Retained Searches',
    description:
      'Discover opportunities sourced through executive search partners and confidential institutional hiring networks before they are publicly advertised.',
    footerPill: 'Exclusive Opportunities',
  },
  {
    id: 'mobility',
    tag: 'GLOBAL REACH',
    title: 'Cross-Border Global Mobility',
    description:
      'Explore leadership and executive opportunities across high-growth international markets, including UAE, Singapore, the UK, Europe, and North America.',
    footerPill: 'UAE · UK · Europe · US',
  },
];

function AdvantageCrestIcon({ id }: { id: AdvantageItem['id'] }) {
  if (id === 'contacts') {
    return <HiOutlineUserGroup className="h-6 w-6" aria-hidden="true" />;
  }

  if (id === 'premarket') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 13l5-5 4 3 6-6" />
        <path d="M16 5h3v3" />
        <rect x="4" y="16" width="2.8" height="4" rx="0.6" fill="currentColor" stroke="none" />
        <rect
          x="9.5"
          y="13.5"
          width="2.8"
          height="6.5"
          rx="0.6"
          fill="currentColor"
          stroke="none"
        />
        <rect x="15" y="11" width="2.8" height="9" rx="0.6" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return <HiOutlineGlobeAlt className="h-6 w-6" aria-hidden="true" />;
}

function AdvantageCard({ item, index }: { item: AdvantageItem; index: number }) {
  const sheenId = useId();

  return (
    <ScrollReveal delay={index * 90} className="h-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          const el = document.getElementById('vault-catalog');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const el = document.getElementById('vault-catalog');
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
        className="group h-full cursor-pointer rounded-[22px] bg-gradient-to-br from-[#EFE0BD] via-[#D8B268] to-[#EAE0CC] p-[1px] shadow-[0_14px_34px_-16px_rgba(6,27,54,0.14),0_6px_16px_-8px_rgba(200,148,62,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_46px_-16px_rgba(200,148,62,0.34)] dark:from-[#D6952F]/55 dark:via-[#243E63] dark:to-[#C8943E]/40"
      >
        <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[21px] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF9] to-[#FAF5EA] p-6 sm:p-7 dark:from-[#0E2240] dark:via-[#0C1E38] dark:to-[#08162B]">
          {/* Soft Top-Right Champagne Foil Diagonal Sheen */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 80"
            className="pointer-events-none absolute top-0 right-0 h-20 w-28 opacity-75 dark:opacity-25"
            fill="none"
          >
            <defs>
              <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5DFB0" stopOpacity="0" />
                <stop offset="55%" stopColor="#EFD18E" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#DFB356" stopOpacity="0.65" />
              </linearGradient>
            </defs>
            <path d="M 38 0 L 120 0 L 120 68 C 92 42 64 18 38 0 Z" fill={`url(#${sheenId})`} />
          </svg>

          <div className="relative z-10">
            {/* Header Row: Dark Navy Circular Gold-Rimmed Crest + Cream Pill Tag */}
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#DFB356] bg-gradient-to-b from-[#0A2547] to-[#041226] text-[#E8B858] shadow-[0_6px_16px_-4px_rgba(6,27,54,0.35)] transition-transform duration-300 group-hover:scale-105">
                <AdvantageCrestIcon id={item.id} />
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF0DA] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#4A3B22] dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#C8943E]" />
                <span>{item.tag}</span>
              </span>
            </div>

            <h3 className="mt-5 font-serif-heading text-[1.22rem] sm:text-[1.28rem] font-bold leading-snug text-[#061B36] transition-colors group-hover:text-[#9A6719] dark:text-white dark:group-hover:text-[#F0C27B]">
              {item.title}
            </h3>

            <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
              {item.description}
            </p>
          </div>

          {/* Hairline Divider & Footer Row with Globe Pill + Circular Arrow */}
          <div className="relative z-10 mt-6 flex items-center justify-between gap-3 border-t border-[#ECE4D2] pt-4 dark:border-white/10">
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[#061B36] dark:text-[#E2E8F0]">
              <HiOutlineGlobeAlt
                className="h-4 w-4 shrink-0 text-[#061B36] dark:text-[#F0C27B]"
                aria-hidden="true"
              />
              <span>{item.footerPill}</span>
            </span>
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DFC798] bg-[#FCF9F1] text-[#061B36] transition-all duration-200 group-hover:border-[#C8943E] group-hover:translate-x-0.5 dark:border-[#C8943E]/40 dark:bg-[#08172E] dark:text-[#F0C27B]"
            >
              <HiOutlineArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}

export default function AdvantageSection() {
  return (
    <section className="relative overflow-hidden border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-12 sm:py-16 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]">
      <div className="relative mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="mx-auto max-w-2xl text-center">
          <Eyebrow align="center" className="mb-3">
            THE GRAVITAS ADVANTAGE
          </Eyebrow>
          <h2 className="mt-2 font-serif-heading text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B36] sm:text-[2.75rem] dark:text-white">
            Why Executives Choose
            <span className="block text-[#B8893A] dark:text-[#F0C27B]">Gravitas Edge</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-[15.5px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
            Traditional job portals rely on keyword algorithms and crowded applicant pools. Gravitas
            Edge provides verified intelligence and direct hiring manager routing.
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-3.5 h-[2px] w-14 rounded-full bg-gradient-to-r from-transparent via-[#C8943E] to-transparent"
          />
        </ScrollReveal>

        <div className="mt-10 sm:mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ADVANTAGE_ITEMS.map((item, idx) => (
            <AdvantageCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
