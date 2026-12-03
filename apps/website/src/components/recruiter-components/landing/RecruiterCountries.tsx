'use client';

import { useState } from 'react';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import { HiGlobeAlt, HiMapPin } from 'react-icons/hi2';

type RegionFilter = 'all' | 'middle-east' | 'europe' | 'apac' | 'americas';

const REGION_TABS: { key: RegionFilter; label: string }[] = [
  { key: 'all', label: 'All Regions' },
  { key: 'middle-east', label: 'UAE & GCC' },
  { key: 'europe', label: 'UK & Europe' },
  { key: 'apac', label: 'India & APAC' },
  { key: 'americas', label: 'North America & Remote' },
];

const COUNTRY_HUBS = [
  {
    region: 'middle-east' as RegionFilter,
    country: 'United Arab Emirates & GCC',
    hubs: 'Dubai DIFC · Abu Dhabi · Riyadh · Doha',
    rolesNote: 'Finance, Energy, Sovereign & Executive Leadership',
    image:
      'https://images.unsplash.com/photo-1547153388-cb6959ce1a56?auto=format&fit=crop&w=1000&q=80',
  },
  {
    region: 'europe' as RegionFilter,
    country: 'United Kingdom & Europe',
    hubs: 'London · Frankfurt · Amsterdam · Zurich',
    rolesNote: 'Banking, Consulting, Enterprise SaaS & Engineering',
    image:
      'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1000&q=80',
  },
  {
    region: 'apac' as RegionFilter,
    country: 'Singapore & Asia-Pacific',
    hubs: 'Singapore · Tokyo · Sydney · Kuala Lumpur',
    rolesNote: 'Regional P&L, Fintech, Supply Chain & AI Leads',
    image:
      'https://images.unsplash.com/photo-1539656363693-53415bcac9bb?auto=format&fit=crop&w=1000&q=80',
  },
  {
    region: 'americas' as RegionFilter,
    country: 'United States & Canada',
    hubs: 'New York · San Francisco · Toronto · Austin',
    rolesNote: 'Executive Search, Product Leadership & Principal Eng',
    image: '/images/recruiter_city_usa.jpg',
  },
  {
    region: 'apac' as RegionFilter,
    country: 'India',
    hubs: 'Mumbai · Bengaluru · Delhi NCR · Hyderabad',
    rolesNote: 'GCC Leadership, CXO Mandates & Growth Tech',
    image: '/images/recruiter_city_india.jpg',
  },
  {
    region: 'americas' as RegionFilter,
    country: 'Global & Cross-Border Remote',
    hubs: 'EMEA · Americas · APAC Distributed Teams',
    rolesNote: 'Remote Directors, Architects & Global Advisors',
    image: '/images/recruiter_global_network.jpg',
  },
];

export function RecruiterCountries() {
  const [region, setRegion] = useState<RegionFilter>('all');

  const visibleHubs =
    region === 'all' ? COUNTRY_HUBS : COUNTRY_HUBS.filter((hub) => hub.region === region);

  return (
    <section
      id="recruiter-countries"
      className="scroll-mt-24 border-b border-[#E9E5DC] bg-white py-14 sm:py-20 dark:border-[#1E3557] dark:bg-[#08172E]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/35 bg-[#FFF9EC] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9C6424] dark:border-[#D6952F]/40 dark:bg-[#0E2340] dark:text-[#F0C27B]">
              <HiGlobeAlt className="h-3.5 w-3.5 text-[#D6952F]" />
              Countries We Work In
            </span>
            <h2 className="mt-2.5 font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
              Hire Across Active Global Corridors
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#5B6479] dark:text-slate-300">
              Dedicated regional candidate vaults spanning Middle East, Europe, APAC, India, North
              America, and remote teams.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {REGION_TABS.map((tab) => {
              const active = region === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRegion(tab.key)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#061B36] text-[#F0C27B] shadow-2xs dark:bg-[#D6952F] dark:text-[#061B36]'
                      : 'border border-[#DCE3EE] bg-[#F8FAFD] text-[#475569] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleHubs.map((hub) => (
            <div
              key={hub.country}
              className="group relative overflow-hidden rounded-2xl border border-[#DCE5F2] bg-[#061B36] text-white shadow-sm transition-all duration-300 [@media(hover:hover)]:lg:hover:-translate-y-1 [@media(hover:hover)]:lg:hover:border-[#D6952F] dark:border-[#1E3557]"
            >
              <div className="relative h-56 w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={hub.image}
                  alt={hub.country}
                  className="h-full w-full object-cover transition-transform duration-500 [@media(hover:hover)]:lg:group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#061B36] via-[#061B36]/55 to-transparent"
                />
                <div className="absolute inset-x-5 bottom-4 space-y-1.5">
                  <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F0C27B]">
                    <HiMapPin className="h-3.5 w-3.5 shrink-0" />
                    <span>{hub.hubs}</span>
                  </p>
                  <h3 className="font-sans text-lg font-extrabold leading-snug text-white">
                    {hub.country}
                  </h3>
                  <p className="text-xs text-slate-200">{hub.rolesNote}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
