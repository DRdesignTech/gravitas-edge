'use client';

import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { fetchVaults, fetchPublicPricing } from '@/lib/services';
import { PricingGroup, Vault } from '@/lib/types';
import { Card, Skeleton, EmptyState, ErrorState } from '@/components/ui';
import { VaultIcon } from '@/components/cards';
import { useCurrency } from '@/components/currency/CurrencyProvider';
import { getErrorMessage } from '@/lib/errors';
import Eyebrow from '@/components/marketing/Eyebrow';
import ResumeUploadCard from '@/components/marketing/ResumeUploadCard';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import {
  HiCheck,
  HiLockClosed,
  HiLockOpen,
  HiOutlineArrowRight,
  HiOutlineBolt,
  HiOutlineBriefcase,
  HiOutlineDocumentText,
  HiOutlineEnvelope,
  HiOutlineGift,
  HiOutlineGlobeAlt,
  HiOutlineMapPin,
  HiOutlineShieldCheck,
  HiOutlineStar,
  HiOutlineUsers,
  HiPaperAirplane,
  HiShieldCheck,
  HiStar,
  HiTag,
} from 'react-icons/hi2';
import AdvantageSection from './AdvantageSection';

function typeLabel(type: string): string {
  const map: Record<string, string> = {
    INDIA: 'REGIONAL',
    GLOBAL: 'GLOBAL ACCESS',
    MIDDLE_EAST: 'MIDDLE EAST',
    INTERNATIONAL: 'INTERNATIONAL',
    OTHER: 'OTHER',
  };
  return map[type] || type;
}

function getVaultIcon(name: string): React.ReactNode {
  const n = name.toLowerCase();
  if (n.includes('early') || n.includes('career')) {
    return (
      <svg
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
        />
      </svg>
    );
  }
  if (n.includes('management') || n.includes('mid')) {
    return (
      <svg
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
        />
      </svg>
    );
  }
  if (n.includes('leadership') || n.includes('senior')) {
    return (
      <svg
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
        />
      </svg>
    );
  }
  if (n.includes('executive') || n.includes('c-suite')) {
    return (
      <svg
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3.5l2.3 4.9 5.2.8-3.8 3.7.9 5.3-4.6-2.4-4.6 2.4.9-5.3-3.8-3.7 5.2-.8L12 3.5Z"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth={1.8} />
      </svg>
    );
  }
  if (n.includes('remote')) {
    return (
      <svg
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16M4 12h16" />
      </svg>
    );
  }
  if (n.includes('uae') || n.includes('global') || n.includes('middle')) {
    return (
      <svg
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        stroke="currentColor"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 2a15.3 15.3 0 014 10 15 15 0 01-4 10 15.3 15.3 0 01-4-10 15 15 0 014-10z"
        />
      </svg>
    );
  }
  return (
    <svg
      className="h-6 w-6"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
      />
    </svg>
  );
}

type VaultFilterCategory = 'ALL' | 'INDIA' | 'GLOBAL' | 'EXECUTIVE';

function getDurationMonths(durationDays: number): number {
  if (durationDays >= 360 && durationDays <= 370) return 12;
  if (durationDays >= 175 && durationDays <= 185) return 6;
  if (durationDays >= 85 && durationDays <= 95) return 3;
  if (durationDays >= 28 && durationDays <= 31) return 1;
  return Math.max(1, Math.round(durationDays / 30));
}

function isAnnualDuration(durationDays: number): boolean {
  return durationDays >= 360;
}

export default function VaultsPage() {
  const { formatPrice, resolveVaultPlans } = useCurrency();
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [pricing, setPricing] = useState<PricingGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState<VaultFilterCategory>('ALL');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([fetchVaults(), fetchPublicPricing()])
      .then(([v, p]) => {
        setVaults(v || []);
        setPricing(p || []);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filteredVaults = useMemo(() => {
    if (activeCategory === 'ALL') return vaults;
    return vaults.filter((v) => {
      const name = (v.name || '').toLowerCase();
      const type = (v.type || '').toUpperCase();
      if (activeCategory === 'INDIA') {
        return type === 'INDIA' || name.includes('india');
      }
      if (activeCategory === 'GLOBAL') {
        return (
          type === 'GLOBAL' ||
          type === 'INTERNATIONAL' ||
          type === 'MIDDLE_EAST' ||
          name.includes('global') ||
          name.includes('international') ||
          name.includes('uae')
        );
      }
      if (activeCategory === 'EXECUTIVE') {
        return (
          name.includes('executive') ||
          name.includes('c-suite') ||
          name.includes('leadership') ||
          name.includes('senior')
        );
      }
      return true;
    });
  }, [vaults, activeCategory]);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 dark:bg-[#07172B] dark:text-slate-100">
      {/* SECTION 1 — EDITORIAL HERO & SUBSCRIPTION OVERVIEW (MATCHING REFERENCE) */}
      <section className="relative overflow-hidden border-b border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] pt-7 pb-9 sm:pt-10 sm:pb-12 text-[#061B36] isolate dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38] dark:text-white">
        {/* Soft Warm Ambient Glow + Sweeping Gold Rim Ribbons on Top Right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/3 h-80 w-96 rounded-full bg-[#E8C57B]/15 blur-3xl dark:bg-[#D6952F]/10"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 600 260"
          className="pointer-events-none absolute top-0 right-0 h-44 sm:h-56 w-[420px] sm:w-[560px] opacity-85 dark:opacity-40"
          fill="none"
        >
          <path
            d="M360,82 C445,28 535,34 610,120"
            stroke="#C8943E"
            strokeWidth="1.8"
            strokeOpacity="0.65"
          />
          <path
            d="M390,94 C470,42 545,50 610,136"
            stroke="#E6C275"
            strokeWidth="1.2"
            strokeOpacity="0.6"
          />
        </svg>

        <div className="relative mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column (7 cols): Breadcrumbs, Eyebrow, Editorial Heading, 4 Divided Trust Pillars */}
            <div className="lg:col-span-7 text-center sm:text-left">
              <ScrollReveal>
                {/* Breadcrumb Pill */}
                <div className="inline-flex items-center gap-2 rounded-full border border-[#DFC798] bg-white px-4 py-1.5 text-xs font-medium text-[#061B36] shadow-2xs dark:border-[#C8943E]/40 dark:bg-[#0D2038] dark:text-[#E2E8F0]">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#D6952F]" />
                  <Link
                    href="/"
                    className="hover:text-[#9A6719] dark:hover:text-[#F0C27B] transition-colors"
                  >
                    Home
                  </Link>
                  <span aria-hidden="true" className="text-[#94A3B8]">
                    /
                  </span>
                  <span className="text-[#334155] dark:text-[#CBD5E1]">Opportunity Vaults</span>
                </div>

                {/* Star Eyebrow Pill */}
                <div className="mt-3.5 block">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#DFC798] bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#061B36] shadow-2xs dark:border-[#C8943E]/40 dark:bg-[#0D2038] dark:text-[#F0C27B]">
                    <HiStar className="h-3.5 w-3.5 text-[#D6952F]" aria-hidden="true" />
                    <span>PLANS &amp; PRICING · CURATED ACCESS</span>
                  </span>
                </div>

                {/* Display Heading with Metallic Gold Swooshed Emphasis */}
                <h1 className="mt-5 font-serif-heading text-[2rem] sm:text-[2.65rem] xl:text-[2.95rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B36] dark:text-white">
                  <span className="block sm:whitespace-nowrap">Choose Access That Matches</span>
                  <span className="block">
                    Your{' '}
                    <span className="relative inline-block italic text-[#B8842B] dark:text-[#F0C27B]">
                      Career Search
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 220 14"
                        className="pointer-events-none absolute -bottom-1.5 left-0 h-3 w-full"
                        fill="none"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M3,11 Q110,1 217,8"
                          stroke="#C8943E"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </span>
                </h1>

                <p className="mt-5 max-w-2xl mx-auto sm:mx-0 text-sm sm:text-[15.5px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
                  Each opportunity collection focuses on a specific geographic market and leadership
                  level. Explore curated career opportunities sourced through our recruitment
                  network.
                </p>

                {/* 4 Trust Feature Columns with Vertical Gold Dividers */}
                <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-y-5 sm:gap-y-0 sm:divide-x sm:divide-[#DFC798]/70 dark:sm:divide-white/15">
                  <div className="flex flex-col items-center sm:pr-4 text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF0DA] text-[#061B36] ring-1 ring-[#C8943E]/25 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="8.5" />
                        <circle cx="12" cy="12" r="4.5" />
                        <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                        <path d="M19.5 4.5L13 11" />
                        <path d="M16.5 4.5h3v3" />
                      </svg>
                    </span>
                    <span className="mt-2.5 text-[12.5px] font-medium leading-snug text-[#061B36] dark:text-[#E2E8F0]">
                      Verified
                      <br />
                      Decision-Maker
                      <br />
                      Contacts
                    </span>
                  </div>

                  <div className="flex flex-col items-center sm:px-4 text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF0DA] text-[#061B36] ring-1 ring-[#C8943E]/25 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                      <HiOutlineGlobeAlt className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="mt-2.5 text-[12.5px] font-medium leading-snug text-[#061B36] dark:text-[#E2E8F0]">
                      {/* International &amp;
                      <br /> */}
                      Global Coverage
                    </span>
                  </div>

                  <div className="flex flex-col items-center sm:px-4 text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF0DA] text-[#061B36] ring-1 ring-[#C8943E]/25 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                      <HiOutlineBolt className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="mt-2.5 text-[12.5px] font-medium leading-snug text-[#061B36] dark:text-[#E2E8F0]">
                      Real-Time
                      <br />
                      Daily Additions
                    </span>
                  </div>

                  <div className="flex flex-col items-center sm:pl-4 text-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FBF0DA] text-[#061B36] ring-1 ring-[#C8943E]/25 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                      <HiOutlineShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="mt-2.5 text-[12.5px] font-medium leading-snug text-[#061B36] dark:text-[#E2E8F0]">
                      Secure Checkout
                      <br />
                      Instant Access
                    </span>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Right Column (5 cols): Midnight-Navy Gold-Framed Featured Access Card */}
            <div className="lg:col-span-5">
              <ScrollReveal direction="right" delay={90}>
                <div className="rounded-[24px] bg-gradient-to-br from-[#F0D28E] via-[#C8943E] to-[#E6C071] p-[1.5px] shadow-[0_24px_54px_-16px_rgba(6,27,54,0.38),0_10px_28px_-10px_rgba(200,148,62,0.28)]">
                  <div className="rounded-[22.5px] bg-gradient-to-br from-[#081F3E] via-[#05152C] to-[#030D1D] p-6 sm:p-7 text-white">
                    {/* Card Header with Circular Gold Diamond Medallion */}
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#E8B858] bg-[#081E3B] text-[#E8B858] ring-4 ring-[#E8B858]/10">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-6 w-6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M6 3h12l4 6-10 12L2 9l4-6z" />
                          <path d="M2 9h20" />
                          <path d="M12 21L8 9l4-6 4 6-4 12z" />
                        </svg>
                      </div>
                      <h2 className="font-serif-heading text-[1.4rem] sm:text-[1.55rem] font-bold leading-[1.15] text-white">
                        Unlock <span className="text-[#F0C673]">Premium</span>
                        <span className="block">Career Opportunities</span>
                      </h2>
                    </div>

                    {/* Gold Hairline Divider */}
                    <div
                      aria-hidden="true"
                      className="my-4 h-px w-full bg-gradient-to-r from-[#C8943E]/85 via-[#F0C673]/55 to-transparent"
                    />

                    <p className="text-[13.5px] leading-relaxed text-[#D8E1EE]">
                      Get exclusive access to top hiring contacts, curated opportunity vaults, and
                      industry-leading roles.
                    </p>

                    <ul className="mt-4 space-y-2.5">
                      {[
                        'Direct Access to Hiring Managers',
                        'Curated Opportunities by Region & Industry',
                        'Stay Ahead with Real-Time Updates',
                      ].map((item) => (
                        <li
                          key={item}
                          className="flex items-center gap-2.5 text-[13.5px] font-medium text-white"
                        >
                          <span
                            aria-hidden="true"
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#F0C673] to-[#C88E2B] text-[#061B36]"
                          >
                            <HiCheck className="h-3 w-3 stroke-[2.8]" />
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById('vault-catalog');
                          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#E6B85C] via-[#F4D992] to-[#DCA23B] px-6 py-3.5 text-sm font-bold text-[#061B36] shadow-[0_12px_26px_-8px_rgba(232,184,88,0.48)] transition-all hover:-translate-y-0.5 hover:brightness-105 cursor-pointer"
                      >
                        <span>Explore Opportunities</span>
                        <HiOutlineArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>

          {/* Integrated Bottom Strip — What your subscription covers */}
          <ScrollReveal delay={60} className="mt-8 sm:mt-10">
            <div className="relative overflow-hidden rounded-[22px] border border-[#E2D1AE] bg-gradient-to-r from-[#FFFFFF] via-[#FFFDF8] to-[#FAF4E8] px-5 py-4 sm:px-6 sm:py-4.5 shadow-[0_12px_30px_-16px_rgba(6,27,54,0.12)] dark:border-[#C8943E]/30 dark:from-[#0E2240] dark:to-[#0A1930]">
              {/* Sweeping Decorative Gold Foil Ribbons at Far Right Edge */}
              <svg
                aria-hidden="true"
                viewBox="0 0 140 96"
                className="pointer-events-none absolute right-0 bottom-0 h-full w-32 opacity-85 dark:opacity-35"
                fill="none"
              >
                <path
                  d="M 20 96 C 65 78 96 42 126 6"
                  stroke="#D9AC54"
                  strokeWidth="6"
                  strokeOpacity="0.45"
                  strokeLinecap="round"
                />
                <path
                  d="M 54 96 C 88 76 112 46 134 14"
                  stroke="#C8943E"
                  strokeWidth="4"
                  strokeOpacity="0.55"
                  strokeLinecap="round"
                />
                <path
                  d="M 88 96 C 110 76 126 52 138 26"
                  stroke="#E8C77B"
                  strokeWidth="2.5"
                  strokeOpacity="0.5"
                  strokeLinecap="round"
                />
              </svg>

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-4">
                  {/* Deep Navy Mail + Notification Bell Square Badge */}
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#0A2242] to-[#041122] text-white ring-1 ring-[#C8943E]/40 shadow-sm">
                    <HiOutlineEnvelope className="h-6 w-6" aria-hidden="true" />
                    <span
                      aria-hidden="true"
                      className="absolute right-2 bottom-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#E8B858] text-[9px] font-bold text-[#061B36]"
                    >
                      !
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="hidden sm:block h-10 w-px shrink-0 bg-[#DFC798]/75 dark:bg-white/15"
                  />

                  <div>
                    <h3 className="text-sm sm:text-[15px] font-bold text-[#061B36] dark:text-white">
                      What your subscription covers:
                    </h3>
                    <p className="mt-0.5 max-w-3xl text-xs sm:text-[13px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
                      You are not paying to apply for jobs. Your subscription covers the meticulous
                      market intelligence of identifying, verifying and organizing direct hiring
                      routes conveniently in one place.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div
                    aria-hidden="true"
                    className="hidden lg:block h-10 w-px bg-[#DFC798]/75 dark:bg-white/15"
                  />
                  <Link
                    href="/opportunities?freePreview=true"
                    className="inline-flex items-center gap-2 rounded-full border border-[#C8943E] bg-white px-5 py-2.5 text-xs sm:text-[13px] font-semibold text-[#061B36] shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-[#FAF4E8] dark:border-[#C8943E]/60 dark:bg-[#08172E] dark:text-[#F0C27B] dark:hover:bg-[#0D2240]"
                  >
                    <HiPaperAirplane className="h-3.5 w-3.5 -rotate-12" aria-hidden="true" />
                    <span>Open Free Preview First</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 2 — VAULT CARDS & PRICING */}
      <section
        id="vault-catalog"
        className="relative overflow-hidden border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-12 sm:py-16 scroll-mt-16 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]"
      >
        <div className="relative mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          {/* Centered Section Header + Pill Filter Bar */}
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <Eyebrow align="center" className="mb-3">
              CURATED OPPORTUNITY VAULTS
            </Eyebrow>
            <h2 className="mt-2 font-serif-heading text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B36] sm:text-[2.75rem] dark:text-white">
              Available{' '}
              <span className="text-[#B8893A] dark:text-[#F0C27B]">Opportunity Vaults</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-[15.5px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
              Choose a single region or combine global access for full executive coverage.
            </p>
          </ScrollReveal>

          {vaults.length > 0 && !loading && (
            <div className="mt-6 flex justify-center">
              <div className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DFD1B4] bg-white p-1.5 shadow-[0_8px_22px_-12px_rgba(6,27,54,0.12)] dark:border-[#C8943E]/35 dark:bg-[#0D2038]">
                {[
                  {
                    key: 'ALL' as const,
                    label: `All Vaults (${vaults.length})`,
                    Icon: HiOutlineGlobeAlt,
                  },
                  {
                    key: 'GLOBAL' as const,
                    label: 'Global & International',
                    Icon: HiOutlineGlobeAlt,
                  },
                  {
                    key: 'EXECUTIVE' as const,
                    label: 'Executive & Senior',
                    Icon: HiOutlineBriefcase,
                  },
                  {
                    key: 'INDIA' as const,
                    label: 'Regional',
                    Icon: HiOutlineMapPin,
                  },
                ].map(({ key, label, Icon }) => {
                  const active = activeCategory === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveCategory(key)}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-b from-[#0A2547] to-[#041226] text-white shadow-sm dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]'
                          : 'text-[#475569] hover:bg-[#FAF6EC] hover:text-[#061B36] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cards Grid */}
          <div className="mt-6 sm:mt-8">
            {loading ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-[420px] rounded-3xl" />
                ))}
              </div>
            ) : error ? (
              <Card>
                <ErrorState message={error} onRetry={load} />
              </Card>
            ) : vaults.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<VaultIcon className="h-6 w-6" />}
                  title="No vaults yet"
                  description="Vaults will appear here as they are published."
                />
              </Card>
            ) : filteredVaults.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DFD1B4] bg-white p-10 text-center dark:border-[#1E3557] dark:bg-[#0D2038]">
                <p className="text-sm font-semibold text-[#5B6479] dark:text-slate-300">
                  No vaults match this category.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveCategory('ALL')}
                  className="mt-3 text-xs font-bold text-[#D6952F] underline underline-offset-4 hover:text-[#B37E28] cursor-pointer"
                >
                  View all vaults
                </button>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 items-stretch">
                {filteredVaults.map((v, idx) => {
                  const vPlans = resolveVaultPlans(
                    pricing.find((g) => g.vault.id === v.id)?.plans ?? [],
                  )
                    .slice()
                    .sort((a, b) => a.durationDays - b.durationDays);
                  const maxDiscount = vPlans.reduce(
                    (m, p) => Math.max(m, p.discountPercentage ?? 0),
                    0,
                  );
                  const hasAnnualPlan = vPlans.some((p) => isAnnualDuration(p.durationDays));
                  const target = v.locked
                    ? `/vaults/${v.id}`
                    : `/opportunities?vaultId=${encodeURIComponent(v.id)}`;
                  const vaultIcon = getVaultIcon(v.name);

                  return (
                    <ScrollReveal key={v.id} delay={(idx % 3) * 60} className="h-full">
                      <div className="group h-full rounded-[22px] bg-gradient-to-br from-[#F0DEB2] via-[#D8B268] to-[#EBE1CE] p-[1px] shadow-[0_14px_30px_-16px_rgba(6,27,54,0.14),0_6px_16px_-8px_rgba(200,148,62,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-16px_rgba(200,148,62,0.3)] dark:from-[#D6952F]/55 dark:via-[#243E63] dark:to-[#C8943E]/40">
                        <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-[21px] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF9] to-[#FAF6EC] p-4 sm:p-5 dark:from-[#0E2240] dark:via-[#0C1E38] dark:to-[#08162B]">
                          <div>
                            {/* Compact Vault Card Header */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DFB356]/50 bg-gradient-to-b from-[#0A2547] to-[#041226] text-[#E8B858] shadow-sm">
                                  {vaultIcon}
                                </div>
                                <div className="min-w-0">
                                  <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#C8943E] dark:text-[#F0C27B]">
                                    {typeLabel(v.type)}
                                  </span>
                                  <h3 className="mt-0.5 font-serif-heading text-base sm:text-[1.05rem] font-bold leading-snug text-[#061B36] dark:text-white">
                                    {v.name}
                                  </h3>
                                </div>
                              </div>

                              <div className="shrink-0">
                                {vPlans.length > 0 && maxDiscount > 0 ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F7EE] px-2 py-0.5 text-[10px] font-bold text-[#14834B] ring-1 ring-[#14834B]/20 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    <HiTag className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                                    <span>Up to {maxDiscount}% OFF</span>
                                  </span>
                                ) : v.locked ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF0DA] px-2 py-0.5 text-[10px] font-semibold text-[#6F5219] ring-1 ring-[#C8943E]/35 dark:bg-amber-500/15 dark:text-amber-300">
                                    <HiLockClosed
                                      className="h-2.5 w-2.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>Locked</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F7EE] px-2 py-0.5 text-[10px] font-semibold text-[#14834B] ring-1 ring-[#14834B]/20 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    <HiLockOpen
                                      className="h-2.5 w-2.5 shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span>Unlocked</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
                              {v.description ||
                                'Curated opportunities and direct hiring routes for verified leadership professionals.'}
                            </p>

                            <div className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[11px] font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                              {['Direct Contacts', 'Verified Roles', 'Daily Updates'].map(
                                (feat) => (
                                  <span key={feat} className="inline-flex items-center gap-1">
                                    <span
                                      aria-hidden="true"
                                      className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#DFAD49] to-[#B78024] text-white"
                                    >
                                      <HiCheck className="h-2 w-2 stroke-[2.8]" />
                                    </span>
                                    <span>{feat}</span>
                                  </span>
                                ),
                              )}
                            </div>
                          </div>

                          {/* Compact Pricing Tray (All 4 Durations in 2x2 Matrix) */}
                          <div className="mt-3.5">
                            {hasAnnualPlan && (
                              <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-[#DFB356]/45 bg-[#061B36] px-2.5 py-1.5 text-[10.5px] font-semibold text-[#F6D58A]">
                                <HiStar
                                  className="h-3 w-3 shrink-0 text-[#F0C27B]"
                                  aria-hidden="true"
                                />
                                <span>12 Months of Access for Approximately the Price of 6</span>
                              </div>
                            )}

                            {vPlans.length > 0 ? (
                              <div className="space-y-2">
                                {vPlans.map((p) => {
                                  const isAnnual = isAnnualDuration(p.durationDays);
                                  const totalDiscounted = Number(p.discountedPrice ?? p.price) || 0;
                                  const originalTotal =
                                    p.regularPrice && p.regularPrice > totalDiscounted
                                      ? Number(p.regularPrice)
                                      : totalDiscounted;
                                  const hasDiscount = originalTotal > totalDiscounted;
                                  const savingsPct =
                                    (p.discountPercentage ?? 0) > 0
                                      ? Math.round(p.discountPercentage)
                                      : hasDiscount && originalTotal > 0
                                        ? Math.round(
                                            ((originalTotal - totalDiscounted) / originalTotal) *
                                              100,
                                          )
                                        : 0;
                                  const months = getDurationMonths(p.durationDays);
                                  const effectiveMonthly =
                                    Math.round((totalDiscounted / months) * 100) / 100;

                                  const currentPriceText = formatPrice(totalDiscounted, p.currency);
                                  const regularPriceText = hasDiscount
                                    ? formatPrice(originalTotal, p.currency)
                                    : null;
                                  const effectiveMonthlyText = formatPrice(
                                    effectiveMonthly,
                                    p.currency,
                                  );
                                  const subscribeHref = v.locked
                                    ? `${target}?plan=${p.id}`
                                    : target;

                                  return (
                                    <div
                                      key={p.id}
                                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 transition-all ${
                                        isAnnual
                                          ? 'border-[1.5px] border-[#DFB356] bg-gradient-to-r from-[#092347] via-[#061B36] to-[#041226] text-white shadow-sm'
                                          : 'border border-[#E5D6B6] bg-white text-[#061B36] hover:border-[#C8943E] dark:border-[#243E63] dark:bg-[#08172E] dark:text-white'
                                      }`}
                                    >
                                      {/* Left: Duration + BEST VALUE / Savings + Effective Monthly */}
                                      <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span
                                            className={`text-xs font-extrabold leading-tight ${
                                              isAnnual
                                                ? 'text-white'
                                                : 'text-[#061B36] dark:text-white'
                                            }`}
                                          >
                                            {p.durationLabel}
                                          </span>

                                          {isAnnual && (
                                            <span className="inline-flex shrink-0 items-center rounded-full bg-gradient-to-r from-[#F0C27B] to-[#C8943E] px-1.5 py-0.5 text-[8.5px] font-extrabold uppercase tracking-wide text-[#061B36]">
                                              Best Value
                                            </span>
                                          )}

                                          {savingsPct > 0 && (
                                            <span
                                              className={`inline-flex shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                                                isAnnual
                                                  ? 'bg-emerald-400/20 text-emerald-300'
                                                  : 'bg-[#E8F7EE] text-[#14834B] dark:bg-emerald-950/60 dark:text-emerald-300'
                                              }`}
                                            >
                                              {isAnnual ? `Save ${savingsPct}%` : `-${savingsPct}%`}
                                            </span>
                                          )}
                                        </div>

                                        <p
                                          className={`mt-0.5 text-[10px] font-medium ${
                                            isAnnual
                                              ? 'text-[#F0C27B]'
                                              : 'text-[#64748B] dark:text-slate-400'
                                          }`}
                                        >
                                          Eff. {effectiveMonthlyText}/mo
                                        </p>
                                      </div>

                                      {/* Right: Total Payable + Original/Current Price + Subscribe Button */}
                                      <div className="flex shrink-0 items-center gap-2.5">
                                        <div className="text-right">
                                          <span
                                            className={`block text-[8.5px] font-bold uppercase tracking-wider ${
                                              isAnnual
                                                ? 'text-[#F0C27B]'
                                                : 'text-[#64748B] dark:text-[#9FB0CC]'
                                            }`}
                                          >
                                            Total Payable
                                          </span>
                                          <div className="mt-0.5 flex items-baseline justify-end gap-1">
                                            {regularPriceText && (
                                              <span
                                                className={`text-[10px] line-through ${
                                                  isAnnual
                                                    ? 'text-slate-300/80'
                                                    : 'text-[#8A95A5] dark:text-slate-400'
                                                }`}
                                              >
                                                {regularPriceText}
                                              </span>
                                            )}
                                            <span className="text-sm font-extrabold leading-none tracking-tight">
                                              {currentPriceText}
                                            </span>
                                          </div>
                                        </div>

                                        <Link
                                          href={subscribeHref}
                                          className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-full px-3 py-1.5 text-[10.5px] font-bold transition-all no-underline ${
                                            isAnnual
                                              ? 'bg-gradient-to-r from-[#F0C27B] via-[#DFB356] to-[#C8943E] text-[#061B36] hover:brightness-105'
                                              : 'border border-[#DFB356] bg-gradient-to-b from-[#0A2547] to-[#041226] text-white hover:border-[#F0C27B] dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]'
                                          }`}
                                        >
                                          <span>{v.locked ? 'Subscribe' : 'Open'}</span>
                                          <HiOutlineArrowRight
                                            className="h-3 w-3 shrink-0"
                                            aria-hidden="true"
                                          />
                                        </Link>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <div className="rounded-xl border border-dashed border-[#DFD1B4] bg-white/80 p-4 text-center dark:border-[#1E3557] dark:bg-[#08172E]">
                                <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                                  Custom enterprise plans available upon request.
                                </p>
                              </div>
                            )}
                          </div>
                        </article>
                      </div>
                    </ScrollReveal>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bottom Centered Flanked Trust Strip matching Reference */}
          <ScrollReveal delay={100} className="mt-9 sm:mt-11">
            <div className="flex items-center justify-center gap-4">
              <div
                aria-hidden="true"
                className="hidden sm:block h-px w-16 md:w-28 bg-gradient-to-r from-transparent to-[#DFC798]"
              />
              <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-full border border-[#DFC798] bg-white px-6 py-2.5 text-xs font-semibold text-[#061B36] shadow-[0_8px_20px_-14px_rgba(6,27,54,0.12)] dark:border-[#C8943E]/40 dark:bg-[#0D2038] dark:text-white">
                <span className="inline-flex items-center gap-2">
                  <HiShieldCheck
                    className="h-4 w-4 shrink-0 text-[#061B36] dark:text-[#F0C27B]"
                    aria-hidden="true"
                  />
                  <span>Secure &amp; Trusted Access</span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-4 w-px bg-[#DFC798]/80 dark:bg-white/15"
                />
                <span>Instant Updates</span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block h-4 w-px bg-[#DFC798]/80 dark:bg-white/15"
                />
                <span>Global Executive Network</span>
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:block h-px w-16 md:w-28 bg-gradient-to-l from-transparent to-[#DFC798]"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 4 — WHY GRAVITAS EDGE VAULTS */}
      <AdvantageSection />

      {/* SECTIONS 5 & 6 — UNLOCK PREMIUM BENEFITS (RESUME UPLOAD + REFERRAL REWARDS) */}
      <section className="border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-12 sm:py-16 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto mb-9 sm:mb-11 max-w-2xl text-center">
            <Eyebrow align="center" className="mb-3">
              UNLOCK PREMIUM BENEFITS
            </Eyebrow>
            <h2 className="mt-2 font-serif-heading text-[2rem] font-bold leading-[1.12] tracking-[-0.02em] text-[#061B36] sm:text-[2.75rem] dark:text-white">
              Get More from{' '}
              <span className="text-[#B8893A] dark:text-[#F0C27B]">Gravitas Edge</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
              Upload your CV or subscribe to unlock exclusive career opportunities and premium
              benefits.
            </p>
          </ScrollReveal>

          <div className="grid gap-7 lg:gap-8 lg:grid-cols-2 items-stretch">
            {/* Left Card: Compact Gold-Framed Interactive Resume Upload */}
            <ScrollReveal direction="left" className="h-full">
              <ResumeUploadCard compact />
            </ScrollReveal>

            {/* Right Card: Metallic Gold Framed Subscriber Referral Rewards */}
            <ScrollReveal direction="right" delay={100} className="h-full">
              <div className="h-full rounded-[24px] bg-gradient-to-br from-[#F0D28E] via-[#C8943E] to-[#E6C071] p-[1.5px] shadow-[0_22px_50px_-16px_rgba(6,27,54,0.16),0_10px_28px_-10px_rgba(200,148,62,0.25)]">
                <div className="flex h-full flex-col justify-between rounded-[22.5px] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF8] to-[#FAF5EA] dark:from-[#0E2240] dark:via-[#0C1E38] dark:to-[#08162B]">
                  <div>
                    {/* Top Midnight Navy Banner with Gold Diamond Crest */}
                    <div className="flex items-center gap-4 sm:gap-5 rounded-t-[22px] border-b border-[#C8943E]/40 bg-gradient-to-r from-[#071D3B] via-[#0B264A] to-[#061933] px-6 py-5 sm:px-7">
                      <div className="flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#E8B858] bg-[#081E3B] text-[#E8B858] ring-4 ring-[#E8B858]/10">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="h-6 w-6 sm:h-7 sm:w-7"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M6 3h12l4 6-10 12L2 9l4-6z" />
                          <path d="M2 9h20" />
                          <path d="M12 21L8 9l4-6 4 6-4 12z" />
                        </svg>
                      </div>
                      <div
                        aria-hidden="true"
                        className="hidden sm:block h-11 w-px shrink-0 bg-[#D8A54B]/55"
                      />
                      <div>
                        <h3 className="font-serif-heading text-[1.28rem] sm:text-[1.45rem] xl:text-[1.52rem] font-bold leading-tight text-white">
                          Subscriber Referral <span className="text-[#F0C673]">Rewards</span>
                        </h3>
                        <p className="mt-1 text-xs sm:text-[13px] text-[#D2DBE8]">
                          Refer a friend or colleague and earn premium benefits.
                        </p>
                      </div>
                    </div>

                    {/* 4 Divided Benefit Rows */}
                    <ul className="divide-y divide-[#EFE8D8] px-6 py-1 sm:px-7 dark:divide-white/10">
                      <li className="flex items-center gap-4 py-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF2DC] text-[#061B36] ring-1 ring-[#C8943E]/30 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                          <HiOutlineGift className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-medium leading-snug text-[#1E293B] dark:text-[#E2E8F0]">
                          Earn exclusive credits for every successful referral
                        </span>
                      </li>
                      <li className="flex items-center gap-4 py-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF2DC] text-[#061B36] ring-1 ring-[#C8943E]/30 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                          <HiOutlineStar className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-medium leading-snug text-[#1E293B] dark:text-[#E2E8F0]">
                          Unlock premium opportunities and insights
                        </span>
                      </li>
                      <li className="flex items-center gap-4 py-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF2DC] text-[#061B36] ring-1 ring-[#C8943E]/30 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.7}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 2.75l2.2 1.85 2.85-.25.9 2.7 2.4 1.55-.85 2.75.85 2.75-2.4 1.55-.9 2.7-2.85-.25L12 20.25l-2.2-1.85-2.85.25-.9-2.7-2.4-1.55.85-2.75-.85-2.75 2.4-1.55.9-2.7 2.85.25L12 2.75z" />
                            <path d="M8.5 14l1-4 2.5 2 2.5-2 1 4h-7z" />
                          </svg>
                        </span>
                        <span className="text-sm font-medium leading-snug text-[#1E293B] dark:text-[#E2E8F0]">
                          Access advanced career tools and resources
                        </span>
                      </li>
                      <li className="flex items-center gap-4 py-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBF2DC] text-[#061B36] ring-1 ring-[#C8943E]/30 dark:bg-[#D6952F]/20 dark:text-[#F0C27B]">
                          <HiOutlineUsers className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-medium leading-snug text-[#1E293B] dark:text-[#E2E8F0]">
                          Help your network grow while advancing your career
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Bottom Outlined Pill CTA */}
                  <div className="px-6 pb-5 pt-2 sm:px-7 sm:pb-6 flex justify-center">
                    <Link
                      href="/dashboard/referrals"
                      className="inline-flex items-center gap-2 rounded-full border border-[#C8943E] bg-white px-6 py-2.5 text-xs sm:text-sm font-semibold text-[#061B36] shadow-2xs transition-all hover:-translate-y-0.5 hover:bg-[#FAF4E8] hover:shadow-sm dark:border-[#C8943E]/60 dark:bg-[#08172E] dark:text-[#F0C27B] dark:hover:bg-[#0D2240]"
                    >
                      <span>Explore Referral Rewards</span>
                      <HiOutlineArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Bottom 3-Column Trust Capsule Bar */}
          <ScrollReveal delay={120} className="mt-7 sm:mt-8">
            <div className="rounded-[24px] border border-[#E3D1AE] bg-gradient-to-r from-[#FFFFFF] via-[#FFFDF8] to-[#FAF4E8] px-5 py-4 shadow-[0_10px_28px_-16px_rgba(6,27,54,0.1)] dark:border-[#C8943E]/30 dark:from-[#0E2240] dark:to-[#0A1930]">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 md:divide-x md:divide-[#DFC798]/70 dark:md:divide-white/15">
                <div className="flex items-center justify-start md:justify-center gap-3.5 md:px-4">
                  <HiOutlineShieldCheck
                    className="h-7 w-7 shrink-0 text-[#061B36] dark:text-[#F0C27B]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#061B36] dark:text-white">
                      Secure &amp; Private
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#AEB9D6]">
                      Your data is always safe
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-start md:justify-center gap-3.5 md:px-4">
                  <HiOutlineBolt
                    className="h-7 w-7 shrink-0 text-[#061B36] dark:text-[#F0C27B]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#061B36] dark:text-white">
                      Instant Access
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#AEB9D6]">
                      Get started in seconds
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-start md:justify-center gap-3.5 md:px-4">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-7 w-7 shrink-0 text-[#061B36] dark:text-[#F0C27B]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 3h12l4 6-10 12L2 9l4-6z" />
                    <path d="M2 9h20" />
                    <path d="M12 21L8 9l4-6 4 6-4 12z" />
                  </svg>
                  <div>
                    <p className="text-sm font-bold text-[#061B36] dark:text-white">
                      Premium Opportunities
                    </p>
                    <p className="text-xs text-[#475569] dark:text-[#AEB9D6]">
                      Curated for professionals
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* FOOTER CALLOUT — STILL DECIDING? (MATCHING REFERENCE) */}
      <section className="relative overflow-hidden border-t border-[#EAE1CF] bg-gradient-to-b from-[#FCFBF7] via-[#FAF7F0] to-[#F6F0E4] py-12 sm:py-16 dark:border-white/10 dark:from-[#0C1E38] dark:via-[#08172E] dark:to-[#0C1E38]">
        {/* Subtle Warm Diagonal Champagne Ribbon Accents on Bottom Right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 220"
          className="pointer-events-none absolute right-0 bottom-0 h-full w-80 opacity-45 dark:opacity-15"
          fill="none"
        >
          <path d="M 80 220 L 420 40 L 420 96 L 175 220 Z" fill="#F2DEC0" fillOpacity="0.6" />
          <path d="M 210 220 L 420 112 L 420 175 L 330 220 Z" fill="#EAD0A8" fillOpacity="0.55" />
        </svg>

        <ScrollReveal className="relative z-10 mx-auto max-w-[1000px] px-4 text-center sm:px-6 lg:px-8">
          <div className="relative">
            {/* Top Centered Eyebrow perched cleanly above the bracket frame */}
            <div className="relative z-20 flex justify-center -mb-3.5">
              <Eyebrow align="center">STILL DECIDING?</Eyebrow>
            </div>

            {/* Rounded Champagne-Gold Bracket Frame */}
            <div className="relative rounded-[36px] border border-[#E2C68D]/80 bg-gradient-to-b from-white/55 via-[#FFFDF9]/45 to-white/35 px-5 pt-9 pb-8 sm:px-10 sm:pt-11 sm:pb-10 shadow-[0_18px_46px_-26px_rgba(200,148,62,0.28)] dark:border-[#C8943E]/40 dark:from-white/[0.03] dark:to-transparent">
              {/* Soft Left & Right Metallic Gold Corner Highlights */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 left-0 w-[1.5px] rounded-full bg-gradient-to-b from-[#DFB356] via-[#C8943E]/45 to-[#DFB356]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-6 right-0 w-[1.5px] rounded-full bg-gradient-to-b from-[#DFB356] via-[#C8943E]/45 to-[#DFB356]"
              />

              <h2 className="font-serif-heading text-[1.6rem] sm:text-[2.25rem] font-bold leading-[1.16] tracking-[-0.02em] text-[#061B36] dark:text-white">
                Which <span className="text-[#C8943E] dark:text-[#F0C27B]">Opportunity Vault</span>{' '}
                fits your search?
              </h2>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5 sm:gap-4">
                <Link
                  href="/opportunities?freePreview=true"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border-[1.5px] border-[#DFB356] bg-gradient-to-b from-[#0A2547] to-[#041226] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(6,27,54,0.48),0_4px_14px_-6px_rgba(200,148,62,0.35)] transition-all hover:-translate-y-0.5 hover:border-[#F0C27B]"
                >
                  <HiOutlineDocumentText
                    className="h-4 w-4 shrink-0 text-[#E8B858]"
                    aria-hidden="true"
                  />
                  <span>View Free Preview</span>
                  <HiOutlineArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('vault-catalog');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#DFC07C] bg-gradient-to-b from-[#FFFFFF] to-[#FAF4E8] px-6 py-3 text-sm font-semibold text-[#061B36] shadow-[0_8px_20px_-10px_rgba(6,27,54,0.12)] transition-all hover:-translate-y-0.5 hover:border-[#C8943E] hover:bg-[#FAF4E8] cursor-pointer dark:border-[#C8943E]/55 dark:from-[#0E2240] dark:to-[#08162B] dark:text-[#F0C27B]"
                >
                  <HiLockClosed className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Unlock Premium Access</span>
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
