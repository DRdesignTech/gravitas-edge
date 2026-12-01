'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Country } from 'country-state-city';
import {
  HiAcademicCap,
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiBanknotes,
  HiBookmark,
  HiBuildingOffice2,
  HiCheck,
  HiCheckCircle,
  HiChevronDown,
  HiClock,
  HiDocumentText,
  HiExclamationCircle,
  HiGift,
  HiHeart,
  HiLockClosed,
  HiLockOpen,
  HiMagnifyingGlass,
  HiMapPin,
  HiOutlineHeart,
  HiShieldCheck,
  HiSparkles,
  HiUserCircle,
  HiXMark,
} from 'react-icons/hi2';
import { useAuth } from '@/lib/auth';
import {
  fetchMyActiveSubscriptions,
  fetchMyProfile,
  fetchMyResumes,
  fetchOpportunities,
  fetchOpportunityInsights,
  fetchReferralSummary,
  fetchVaults,
} from '@/lib/services';
import {
  Opportunity,
  OpportunityInsightsResponse,
  ReferralSummary,
  Resume,
  Subscription,
  UserProfile,
  Vault,
} from '@/lib/types';
import {
  displayExperience,
  formatDate,
  formatMoney,
  hasExperience,
  isMeaningful,
} from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';
import { canRevealCompanyExperience } from '@/lib/opportunity-access';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui';

const SAVED_JOBS_KEY = 'ge_saved_opportunities';

function readSavedJobs(): Opportunity[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_JOBS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeSavedJobs(items: Opportunity[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('ge-saved-jobs-updated'));
  } catch {
    // Ignore storage errors
  }
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return `${bytes} bytes`;
}

function daysRemaining(endDate?: string | null): number {
  if (!endDate) return 0;
  return Math.max(0, Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000));
}

function extractEmail(contact?: string | null, url?: string | null): string | null {
  const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/gi;
  if (contact) {
    const m = contact.match(emailRegex);
    if (m && m[0]) return m[0];
  }
  if (url && url.startsWith('mailto:')) {
    const m = url.replace(/^mailto:/i, '').split('?')[0].trim();
    if (m) return m;
  }
  return null;
}

function buildApplyMailto(
  email: string,
  opportunity: { title: string; company?: string | null },
): string {
  const subject = encodeURIComponent(`Application: ${opportunity.title}`);
  const body = encodeURIComponent(
    `Dear Hiring Team,\n\nI am writing to express my strong interest in the ${opportunity.title} opportunity${
      opportunity.company ? ` at ${opportunity.company}` : ''
    }.\n\nPlease find my resume and profile details attached.\n\nBest regards,`,
  );
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

function getCourseSearchUrl(searchQuery: string): string {
  return `https://www.coursera.org/search?query=${encodeURIComponent(searchQuery)}`;
}

function MatchDonut({ percentage }: { percentage: number }) {
  const clamped = Math.min(100, Math.max(0, Math.round(percentage)));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 70 ? '#16A34A' : clamped >= 45 ? '#D6952F' : '#E11D48';

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-slate-100 dark:text-white/10"
        />
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-extrabold leading-none text-[#061B36] dark:text-white">
          {clamped}%
        </span>
        <span className="mt-0.5 text-[10px] font-semibold text-[#5B6479] dark:text-slate-400">
          Match
        </span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get('tab');
  const { user, hasVaultAccess } = useAuth();

  // Candidate summary state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [vaults, setVaults] = useState<Vault[]>([]);
  const [referral, setReferral] = useState<ReferralSummary | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Opportunities & filters
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loadingOpps, setLoadingOpps] = useState(true);
  const [oppsError, setOppsError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedSeniority, setSelectedSeniority] = useState('');
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [seniorityOpen, setSeniorityOpen] = useState(false);

  // Selected featured opportunity + live AI insights
  const [selectedOpp, setSelectedOpp] = useState<Opportunity | null>(null);
  const [insights, setInsights] = useState<OpportunityInsightsResponse | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState('');

  // Bottom strip tab + Saved Jobs
  const [bottomTab, setBottomTab] = useState<'similar' | 'saved'>(
    urlTab === 'saved' ? 'saved' : 'similar',
  );
  const [savedJobs, setSavedJobs] = useState<Opportunity[]>([]);

  const locationRef = useRef<HTMLDivElement>(null);
  const seniorityRef = useRef<HTMLDivElement>(null);
  const insightsReqRef = useRef(0);

  const allCountries = useMemo(() => Country.getAllCountries(), []);
  const filteredCountries = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();
    if (!q) return allCountries;
    return allCountries.filter((c) => c.name.toLowerCase().includes(q));
  }, [allCountries, locationSearch]);

  useEffect(() => {
    setSavedJobs(readSavedJobs());
  }, []);

  useEffect(() => {
    if (urlTab === 'saved') setBottomTab('saved');
    else setBottomTab('similar');
  }, [urlTab]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (locationRef.current && !locationRef.current.contains(e.target as Node)) {
        setLocationOpen(false);
      }
      if (seniorityRef.current && !seniorityRef.current.contains(e.target as Node)) {
        setSeniorityOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLocationOpen(false);
        setSeniorityOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    Promise.all([
      fetchMyProfile().catch(() => null),
      fetchMyResumes().catch(() => []),
      fetchMyActiveSubscriptions().catch(() => []),
      fetchVaults().catch(() => []),
      fetchReferralSummary().catch(() => null),
    ]).then(([p, r, s, v, ref]) => {
      setProfile(p);
      setResumes(Array.isArray(r) ? r : []);
      setSubs(Array.isArray(s) ? s : []);
      setVaults(Array.isArray(v) ? v : []);
      setReferral(ref);
    });
  }, []);

  const loadOpportunities = useCallback(async () => {
    setLoadingOpps(true);
    setOppsError('');
    try {
      const res = await fetchOpportunities({
        page: 1,
        limit: 40,
        search: appliedSearch || undefined,
        country:
          selectedLocation && selectedLocation !== 'GLOBAL'
            ? selectedLocation
            : undefined,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      });
      const items = res.items || [];
      setOpportunities(items);
      setSelectedOpp((prev) => {
        if (prev && items.some((item) => item.id === prev.id)) return prev;
        return items[0] ?? null;
      });
    } catch (e) {
      setOppsError(getErrorMessage(e));
      setOpportunities([]);
    } finally {
      setLoadingOpps(false);
    }
  }, [appliedSearch, selectedLocation]);

  useEffect(() => {
    void loadOpportunities();
  }, [loadOpportunities]);

  const loadInsightsForOpportunity = useCallback(async (oppId: string) => {
    const reqId = ++insightsReqRef.current;
    setInsightsLoading(true);
    setInsightsError('');
    try {
      const res = await fetchOpportunityInsights(oppId);
      if (reqId !== insightsReqRef.current) return;
      setInsights(res);
    } catch (e) {
      if (reqId !== insightsReqRef.current) return;
      setInsightsError(getErrorMessage(e));
      setInsights(null);
    } finally {
      if (reqId === insightsReqRef.current) {
        setInsightsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (selectedOpp?.id) {
      void loadInsightsForOpportunity(selectedOpp.id);
    } else {
      setInsights(null);
    }
  }, [selectedOpp?.id, loadInsightsForOpportunity]);

  // Client-side seniority & global-remote filtering
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((o) => {
      if (selectedLocation === 'GLOBAL') {
        const c = (o.country || '').toLowerCase();
        const l = (o.location || '').toLowerCase();
        if (!c.includes('global') && !l.includes('remote') && !c.includes('remote')) {
          return false;
        }
      }
      if (selectedSeniority) {
        const minExp = o.minExperience ?? 0;
        if (selectedSeniority === 'executive' && minExp < 15) return false;
        if (selectedSeniority === 'leadership' && (minExp < 10 || minExp >= 15)) return false;
        if (selectedSeniority === 'management' && (minExp < 5 || minExp >= 10)) return false;
        if (selectedSeniority === 'early' && minExp >= 5) return false;
      }
      return true;
    });
  }, [opportunities, selectedLocation, selectedSeniority]);

  const handleGlobalSearch = useCallback(() => {
    const params = new URLSearchParams();
    const q = searchInput.trim();
    if (q) params.set('search', q);
    if (selectedLocation === 'GLOBAL') {
      params.set('category', 'GLOBAL');
    } else if (selectedLocation) {
      params.set('country', selectedLocation);
    }
    if (selectedSeniority) params.set('seniority', selectedSeniority);
    const qs = params.toString();
    router.push(qs ? `/opportunities?${qs}` : '/opportunities');
  }, [router, searchInput, selectedLocation, selectedSeniority]);

  const activeFeatured =
    selectedOpp && filteredOpportunities.some((o) => o.id === selectedOpp.id)
      ? selectedOpp
      : filteredOpportunities[0] ?? savedJobs[0] ?? null;

  const similarList = useMemo(() => {
    const list = filteredOpportunities.filter((o) => o.id !== activeFeatured?.id);
    return list.slice(0, 8);
  }, [filteredOpportunities, activeFeatured?.id]);

  const savedIds = useMemo(() => new Set(savedJobs.map((j) => j.id)), [savedJobs]);

  const toggleSaveJob = (opp: Opportunity) => {
    const exists = savedJobs.some((j) => j.id === opp.id);
    const next = exists ? savedJobs.filter((j) => j.id !== opp.id) : [opp, ...savedJobs];
    setSavedJobs(next);
    writeSavedJobs(next);
  };

  // Candidate summary derived values
  const fullName = profile?.fullName || user?.profile?.fullName || user?.email || 'Candidate';
  const firstName = fullName.split(/\s+/)[0] || 'Candidate';
  const roleLine =
    profile?.currentJobTitle || user?.profile?.currentJobTitle || 'Executive Candidate';
  const location = profile?.location || user?.profile?.location || 'Global';
  const latestResume = resumes[0] ?? null;
  const unlockedVaults = vaults.filter((v) => !v.locked);
  const activeSub = subs[0] ?? null;
  const subDaysLeft = activeSub ? daysRemaining(activeSub.endDate) : 0;

  let completeness = 35;
  if (profile?.fullName || user?.profile?.fullName) completeness += 20;
  if (roleLine && roleLine !== 'Executive Candidate') completeness += 15;
  if (profile?.location || user?.profile?.location) completeness += 10;
  if (latestResume) completeness += 20;

  const handleCopyCode = () => {
    if (!referral?.referralCode) return;
    navigator.clipboard.writeText(referral.referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const availableIndustries = useMemo(() => {
    const set = new Set<string>();
    opportunities.forEach((o) => {
      if (o.industry) set.add(o.industry);
    });
    return Array.from(set).sort();
  }, [opportunities]);

  const bottomCards = bottomTab === 'saved' ? savedJobs : similarList;
  const featuredEmail = activeFeatured
    ? extractEmail(activeFeatured.applicationContact, activeFeatured.applicationUrl)
    : null;
  const canRevealFeatured = activeFeatured
    ? canRevealCompanyExperience(activeFeatured, hasVaultAccess)
    : false;

  return (
    <div className="space-y-5">
      {/* ══════════════════════════════════════════════════════════════════
          1. EXECUTIVE COMMAND HEADER + SEARCH & FILTER BAR
          ══════════════════════════════════════════════════════════════════ */}
      <section className="relative rounded-3xl border border-[#DCE5F2] bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE] to-[#E6EFFB] p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:from-[#0B1F3A] dark:via-[#0D2340] dark:to-[#091A31]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
        >
          <div
            className="absolute inset-y-0 right-0 w-full sm:w-3/5 opacity-70 dark:opacity-45 bg-cover bg-center [mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)]"
            style={{ backgroundImage: "url('/images/vault_uae_global.jpg')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE]/70 to-transparent dark:from-[#0B1F3A] dark:via-[#0D2340]/70 dark:to-transparent" />
        </div>

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
                Welcome Back, {firstName}
              </h1>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#334155] dark:text-slate-300">
                Everything you need in one view — profile readiness, active vault access, AI job fit, and global opportunities.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/profile"
                className="rounded-xl border border-[#DCE3EE] bg-white px-3.5 py-2 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
              >
                Edit Profile
              </Link>
              <Link
                href="/dashboard/resumes"
                className="rounded-xl bg-[#061B36] px-3.5 py-2 text-xs font-bold text-[#F0C27B] shadow-2xs transition hover:bg-[#102E57] no-underline"
              >
                {latestResume ? 'Update CV' : 'Upload CV'}
              </Link>
            </div>
          </div>

          {/* Search + Filter Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGlobalSearch();
            }}
            className="mt-4 flex flex-col gap-2.5 lg:flex-row lg:items-center"
          >
            <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[#DCE3EE] bg-white px-3 py-1.5 shadow-xs focus-within:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E]">
              <HiMagnifyingGlass className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by role, skill, location, or keyword..."
                className="w-full bg-transparent py-2 pr-2 text-xs sm:text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setAppliedSearch('');
                  }}
                  aria-label="Clear search"
                  className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
                >
                  <HiXMark className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Custom Location Dropdown */}
              <div ref={locationRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setLocationOpen((prev) => !prev);
                    setSeniorityOpen(false);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={locationOpen}
                  className={`inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-xs transition cursor-pointer min-w-[165px] max-w-[210px] ${
                    selectedLocation
                      ? 'border-[#D6952F] bg-[#FFF9EC] text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                      : 'border-[#DCE3EE] bg-white text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <HiMapPin className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                    <span className="truncate">
                      {selectedLocation === 'GLOBAL'
                        ? 'Global & Remote'
                        : selectedLocation || 'All Locations'}
                    </span>
                  </span>
                  <HiChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                      locationOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {locationOpen && (
                  <div className="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-[#DCE3EE] bg-white p-2 shadow-xl dark:border-[#1E3557] dark:bg-[#0E2340]">
                    <div className="flex items-center gap-2 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-2.5 py-1.5 dark:border-[#1E3557] dark:bg-[#08172E]">
                      <HiMagnifyingGlass className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                      <input
                        type="text"
                        value={locationSearch}
                        onChange={(e) => setLocationSearch(e.target.value)}
                        placeholder="Filter country..."
                        className="w-full bg-transparent text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
                      />
                    </div>
                    <div className="mt-1.5 max-h-56 overflow-y-auto space-y-0.5 pr-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLocation('');
                          setLocationOpen(false);
                          setLocationSearch('');
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                          !selectedLocation
                            ? 'bg-[#FFF9EC] text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                            : 'text-[#061B36] hover:bg-[#F4F8FE] dark:text-slate-200 dark:hover:bg-[#132A4A]'
                        }`}
                      >
                        <span>All Locations</span>
                        {!selectedLocation && <HiCheck className="h-3.5 w-3.5 text-[#D6952F]" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLocation('GLOBAL');
                          setLocationOpen(false);
                          setLocationSearch('');
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                          selectedLocation === 'GLOBAL'
                            ? 'bg-[#FFF9EC] text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                            : 'text-[#061B36] hover:bg-[#F4F8FE] dark:text-slate-200 dark:hover:bg-[#132A4A]'
                        }`}
                      >
                        <span>Global &amp; Remote</span>
                        {selectedLocation === 'GLOBAL' && (
                          <HiCheck className="h-3.5 w-3.5 text-[#D6952F]" />
                        )}
                      </button>
                      {filteredCountries.map((c) => (
                        <button
                          key={c.isoCode}
                          type="button"
                          onClick={() => {
                            setSelectedLocation(c.name);
                            setLocationOpen(false);
                            setLocationSearch('');
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium transition cursor-pointer ${
                            selectedLocation === c.name
                              ? 'bg-[#FFF9EC] font-semibold text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                              : 'text-[#061B36] hover:bg-[#F4F8FE] dark:text-slate-200 dark:hover:bg-[#132A4A]'
                          }`}
                        >
                          <span className="truncate">{c.name}</span>
                          {selectedLocation === c.name && (
                            <HiCheck className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Custom Seniority Dropdown */}
              <div ref={seniorityRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSeniorityOpen((prev) => !prev);
                    setLocationOpen(false);
                  }}
                  aria-haspopup="listbox"
                  aria-expanded={seniorityOpen}
                  className={`inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold shadow-xs transition cursor-pointer min-w-[165px] ${
                    selectedSeniority
                      ? 'border-[#D6952F] bg-[#FFF9EC] text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                      : 'border-[#DCE3EE] bg-white text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <HiBuildingOffice2 className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                    <span className="truncate">
                      {selectedSeniority === 'executive'
                        ? 'Executive (15+ yrs)'
                        : selectedSeniority === 'leadership'
                          ? 'Leadership (10–15 yrs)'
                          : selectedSeniority === 'management'
                            ? 'Management (5–10 yrs)'
                            : selectedSeniority === 'early'
                              ? 'Early Career (0–5 yrs)'
                              : 'All Seniority'}
                    </span>
                  </span>
                  <HiChevronDown
                    className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                      seniorityOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {seniorityOpen && (
                  <div className="absolute left-0 top-full z-50 mt-2 w-60 rounded-2xl border border-[#DCE3EE] bg-white p-1.5 shadow-xl dark:border-[#1E3557] dark:bg-[#0E2340]">
                    {[
                      { value: '', label: 'All Seniority' },
                      { value: 'executive', label: 'Executive (15+ yrs)' },
                      { value: 'leadership', label: 'Leadership (10–15 yrs)' },
                      { value: 'management', label: 'Management (5–10 yrs)' },
                      { value: 'early', label: 'Early Career (0–5 yrs)' },
                    ].map((opt) => (
                      <button
                        key={opt.value || 'all'}
                        type="button"
                        onClick={() => {
                          setSelectedSeniority(opt.value);
                          setSeniorityOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer ${
                          selectedSeniority === opt.value
                            ? 'bg-[#FFF9EC] font-semibold text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                            : 'font-medium text-[#061B36] hover:bg-[#F4F8FE] dark:text-slate-200 dark:hover:bg-[#132A4A]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {selectedSeniority === opt.value && (
                          <HiCheck className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                title="Search opportunities with selected filters"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] cursor-pointer"
              >
                <HiMagnifyingGlass className="h-3.5 w-3.5 shrink-0" />
                <span>Search</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          2. 4-CARD CANDIDATE AT-A-GLANCE KPI STRIP
          ══════════════════════════════════════════════════════════════════ */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Profile & Completeness */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                <HiUserCircle className="h-4 w-4 text-[#D6952F]" />
                Profile Readiness
              </span>
              <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                {completeness}%
              </span>
            </div>
            <p className="mt-1.5 truncate text-sm font-extrabold text-[#061B36] dark:text-white">
              {roleLine}
            </p>
            <p className="truncate text-[11px] text-[#5B6479] dark:text-slate-400">
              {location}
            </p>
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full ${
                  completeness >= 80
                    ? 'bg-emerald-500'
                    : completeness >= 50
                      ? 'bg-[#D6952F]'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${completeness}%` }}
              />
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#F0ECE1] flex items-center justify-between text-[11px] dark:border-white/10">
            <span className="text-[#5B6479] dark:text-slate-400">
              {completeness < 100 ? `+${100 - completeness}% remaining` : 'Profile verified'}
            </span>
            <Link
              href="/dashboard/profile"
              className="font-bold text-[#D6952F] hover:underline no-underline"
            >
              {completeness < 100 ? 'Complete →' : 'Manage →'}
            </Link>
          </div>
        </div>

        {/* Card 2: Active Resume */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                <HiDocumentText className="h-4 w-4 text-[#D6952F]" />
                Active Resume
              </span>
              {latestResume ? (
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  Active
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  Missing
                </span>
              )}
            </div>
            {latestResume ? (
              <>
                <p className="mt-1.5 truncate text-sm font-extrabold text-[#061B36] dark:text-white">
                  {latestResume.originalName}
                </p>
                <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                  {formatFileSize(latestResume.fileSize)} · {formatDate(latestResume.uploadedAt)}
                </p>
              </>
            ) : (
              <>
                <p className="mt-1.5 text-sm font-extrabold text-[#061B36] dark:text-white">
                  No CV uploaded yet
                </p>
                <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                  Upload CV to power AI match &amp; outreach
                </p>
              </>
            )}
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#F0ECE1] flex items-center justify-between text-[11px] dark:border-white/10">
            <span className="text-[#5B6479] dark:text-slate-400">
              {resumes.length} {resumes.length === 1 ? 'file' : 'files'} stored
            </span>
            <Link
              href="/dashboard/resumes"
              className="font-bold text-[#D6952F] hover:underline no-underline"
            >
              {latestResume ? 'Replace / View →' : 'Upload CV →'}
            </Link>
          </div>
        </div>

        {/* Card 3: Vault Access & Subscription */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                <HiShieldCheck className="h-4 w-4 text-[#D6952F]" />
                Vault Access
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  activeSub || hasVaultAccess
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 text-[#5B6479] dark:bg-white/10 dark:text-slate-300'
                }`}
              >
                {activeSub || hasVaultAccess ? 'Unlocked' : 'Preview Mode'}
              </span>
            </div>
            <p className="mt-1.5 truncate text-sm font-extrabold text-[#061B36] dark:text-white">
              {activeSub?.plan?.name || (hasVaultAccess ? 'Executive Vault' : 'Free Preview Tier')}
            </p>
            <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
              {activeSub
                ? `${subDaysLeft} days remaining · ${unlockedVaults.length} vaults`
                : 'Subscribe to unlock hiring manager contacts'}
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#F0ECE1] flex items-center justify-between text-[11px] dark:border-white/10">
            <Link
              href="/dashboard/vaults"
              className="font-semibold text-[#5B6479] hover:text-[#061B36] dark:text-slate-300 no-underline"
            >
              My Vaults ({unlockedVaults.length})
            </Link>
            <Link
              href={activeSub ? '/dashboard/subscriptions' : '/plans'}
              className="font-bold text-[#D6952F] hover:underline no-underline"
            >
              {activeSub ? 'Manage Plan →' : 'View Plans →'}
            </Link>
          </div>
        </div>

        {/* Card 4: Referral Wallet */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                <HiGift className="h-4 w-4 text-[#D6952F]" />
                Referral Wallet
              </span>
              <span className="text-[11px] font-bold text-[#5B6479] dark:text-slate-400">
                {referral?.counts.totalReferrals ?? 0} refs
              </span>
            </div>
            <p className="mt-1.5 text-lg font-extrabold text-[#061B36] dark:text-white">
              {formatMoney(
                referral?.commissionTotalAmount ? Number(referral.commissionTotalAmount) : 0,
                'INR',
              )}
            </p>
            <p className="text-[11px] text-[#5B6479] dark:text-slate-400">
              Share your partner code to earn direct payouts
            </p>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#F0ECE1] flex items-center justify-between gap-2 text-[11px] dark:border-white/10">
            {referral?.referralCode ? (
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 rounded-lg bg-[#061B36] px-2.5 py-1 text-[10px] font-bold text-[#F0C27B] hover:bg-[#102E57] cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <HiCheck className="h-3 w-3 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <span>Copy: {referral.referralCode}</span>
                )}
              </button>
            ) : (
              <span className="text-[#8C9AC0]">Partner Program</span>
            )}
            <Link
              href="/dashboard/referrals"
              className="font-bold text-[#D6952F] hover:underline no-underline"
            >
              Details →
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          3. 3-COLUMN FEATURED WORKSPACE: OPPORTUNITY | AI MATCH | COURSES
          ══════════════════════════════════════════════════════════════════ */}
      {loadingOpps ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Skeleton className="h-[340px] rounded-2xl" />
          <Skeleton className="h-[340px] rounded-2xl" />
          <Skeleton className="h-[340px] rounded-2xl" />
        </div>
      ) : oppsError ? (
        <ErrorState message={oppsError} onRetry={loadOpportunities} />
      ) : !activeFeatured ? (
        <EmptyState
          title="No matching opportunities"
          description="Try clearing your search or location filters to view available global roles."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setAppliedSearch('');
                setSelectedLocation('');
                setSelectedSeniority('');
              }}
              className="rounded-xl bg-[#061B36] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
          {/* COLUMN 1: FEATURED OPPORTUNITY */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div>
              {/* Top Row: Real Access Status + Save Icon */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                      activeFeatured.isFullAccess
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border border-[#DCE5F2] bg-[#F8FAFD] text-[#061B36] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-[#F0C27B]'
                    }`}
                  >
                    {activeFeatured.isFullAccess ? (
                      <HiLockOpen className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <HiLockClosed className="h-3.5 w-3.5 text-[#D6952F]" />
                    )}
                    <span>
                      {activeFeatured.isFullAccess ? 'Unlocked Access' : 'Protected Preview'}
                    </span>
                  </span>

                  {activeFeatured.employmentType && (
                    <span className="rounded-full bg-[#EEF4FC] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#061B36] dark:bg-[#152943] dark:text-slate-200">
                      {activeFeatured.employmentType.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleSaveJob(activeFeatured)}
                  aria-label={savedIds.has(activeFeatured.id) ? 'Unsave job' : 'Save job'}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DCE3EE] text-[#5B6479] hover:border-[#D6952F] hover:text-[#D6952F] dark:border-[#1E3557] dark:text-slate-300 cursor-pointer"
                >
                  {savedIds.has(activeFeatured.id) ? (
                    <HiHeart className="h-4 w-4 text-rose-500" />
                  ) : (
                    <HiOutlineHeart className="h-4 w-4" />
                  )}
                </button>
              </div>

              <h2 className="mt-3.5 text-xl font-extrabold leading-snug text-[#061B36] dark:text-white">
                {activeFeatured.title}
              </h2>

              {/* Structured Mandate Details Grid */}
              <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-[#DCE5F2] bg-[#F8FAFD] p-2.5 dark:border-[#1E3557] dark:bg-[#08172E]">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Organization
                  </span>
                  <span className="mt-0.5 block truncate font-bold text-[#061B36] dark:text-white">
                    {canRevealFeatured && isMeaningful(activeFeatured.company)
                      ? activeFeatured.company
                      : 'Confidential Mandate'}
                  </span>
                </div>

                <div className="rounded-xl border border-[#DCE5F2] bg-[#F8FAFD] p-2.5 dark:border-[#1E3557] dark:bg-[#08172E]">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Compensation
                  </span>
                  <span className="mt-0.5 block truncate font-bold text-[#061B36] dark:text-emerald-400">
                    {isMeaningful(activeFeatured.salary)
                      ? activeFeatured.salary
                      : 'Executive Package'}
                  </span>
                </div>
              </div>

              <div className="mt-3 space-y-2 text-xs text-[#475569] dark:text-slate-300">
                {(activeFeatured.industry || activeFeatured.functionalArea) && (
                  <div className="flex items-center gap-2">
                    <HiBuildingOffice2 className="h-4 w-4 shrink-0 text-[#D6952F]" />
                    <span className="truncate font-medium">
                      {[activeFeatured.industry, activeFeatured.functionalArea]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <HiMapPin className="h-4 w-4 shrink-0 text-[#D6952F]" />
                  <span className="truncate font-medium">
                    {activeFeatured.location || activeFeatured.country || 'Global'}
                    {activeFeatured.location &&
                    activeFeatured.country &&
                    !activeFeatured.location.includes(activeFeatured.country)
                      ? `, ${activeFeatured.country}`
                      : ''}
                  </span>
                </div>
                {hasExperience(
                  activeFeatured.experienceText,
                  activeFeatured.minExperience,
                  activeFeatured.maxExperience,
                ) && (
                  <div className="flex items-center gap-2">
                    <HiClock className="h-4 w-4 shrink-0 text-[#D6952F]" />
                    <span className="font-medium">
                      {displayExperience(
                        activeFeatured.experienceText,
                        activeFeatured.minExperience,
                        activeFeatured.maxExperience,
                      )}
                    </span>
                  </div>
                )}
                {(activeFeatured.publishedDate || activeFeatured.createdAt) && (
                  <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                    <HiDocumentText className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
                    <span>
                      Posted {formatDate(activeFeatured.publishedDate || activeFeatured.createdAt)}
                    </span>
                  </div>
                )}
              </div>

              {activeFeatured.vaults && activeFeatured.vaults.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeFeatured.vaults.slice(0, 3).map((v) => (
                    <span
                      key={v.id}
                      className="rounded-md bg-[#061B36] px-2 py-0.5 text-[10px] font-semibold text-[#F0C27B]"
                    >
                      {v.name}
                    </span>
                  ))}
                </div>
              )}

              {(activeFeatured.description || activeFeatured.qualification) && (
                <div className="mt-3.5 rounded-xl border border-[#DCE5F2] bg-[#F8FAFD] p-3 dark:border-[#1E3557] dark:bg-[#08172E]">
                  <p className="line-clamp-3 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                    {activeFeatured.description || activeFeatured.qualification}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-2 pt-3 border-t border-[#EEF2F7] dark:border-white/10">
              {activeFeatured.isFullAccess && featuredEmail && (
                <a
                  href={buildApplyMailto(featuredEmail, {
                    title: activeFeatured.title,
                    company: canRevealFeatured ? activeFeatured.company : undefined,
                  })}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 no-underline"
                >
                  <span>Apply Directly</span>
                  <HiArrowRight className="h-3.5 w-3.5" />
                </a>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/opportunities/${activeFeatured.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#061B36] px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#102E57] dark:bg-[#D6952F] dark:text-[#061B36] no-underline"
                >
                  {activeFeatured.isFullAccess ? (
                    <HiLockOpen className="h-3.5 w-3.5" />
                  ) : (
                    <HiLockClosed className="h-3.5 w-3.5 text-[#F0C27B] dark:text-[#061B36]" />
                  )}
                  <span>View Full Details</span>
                </Link>

                <Link
                  href={`/dashboard/opportunities/${activeFeatured.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
                >
                  <HiSparkles className="h-3.5 w-3.5" />
                  <span>AI Analysis</span>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleSaveJob(activeFeatured)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                    savedIds.has(activeFeatured.id)
                      ? 'border-[#D6952F] bg-[#FFF9EC] text-[#9C6424] dark:bg-[#D6952F]/20 dark:text-[#F0C27B]'
                      : 'border-[#DCE3EE] bg-white text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white'
                  }`}
                >
                  <HiBookmark className="h-3.5 w-3.5" />
                  <span>{savedIds.has(activeFeatured.id) ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* COLUMN 2: AI PROFILE MATCH */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HiSparkles className="h-4 w-4 text-[#D6952F]" />
                  <h2 className="text-sm font-extrabold text-[#061B36] dark:text-white">
                    AI Profile Match
                  </h2>
                </div>
                {insights && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      insights.matchPercentage >= 70
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : insights.matchPercentage >= 45
                          ? 'bg-[#D6952F]/15 text-[#9C6424] dark:text-[#F0C27B]'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {insights.selectionChanceLabel} Match
                  </span>
                )}
              </div>

              {insightsLoading ? (
                <div className="mt-5 space-y-3">
                  <Skeleton className="h-24 rounded-2xl" />
                  <Skeleton className="h-20 rounded-xl" />
                </div>
              ) : insightsError ? (
                <div className="mt-4">
                  <ErrorState
                    message={insightsError}
                    onRetry={() => loadInsightsForOpportunity(activeFeatured.id)}
                  />
                </div>
              ) : insights ? (
                <>
                  <div className="mt-4 flex items-start gap-4">
                    <MatchDonut percentage={insights.matchPercentage} />

                    <div className="min-w-0 flex-1 space-y-1.5">
                      {insights.matchingInResume.slice(0, 3).map((pt) => (
                        <div
                          key={pt}
                          className="flex items-start gap-1.5 text-[11px] font-medium leading-snug text-[#061B36] dark:text-slate-200"
                        >
                          <HiCheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span className="line-clamp-2">{pt}</span>
                        </div>
                      ))}
                      {insights.missingInResume.slice(0, 2).map((pt) => (
                        <div
                          key={pt}
                          className="flex items-start gap-1.5 text-[11px] font-medium leading-snug text-[#9C6424] dark:text-[#F0C27B]"
                        >
                          <HiExclamationCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                          <span className="line-clamp-2">{pt}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-[#E9E5DC] bg-[#F8FAFC] p-3 text-xs leading-relaxed text-[#061B36] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-200">
                    <span className="font-extrabold text-[#061B36] dark:text-[#F0C27B]">
                      Focus:{' '}
                    </span>
                    {insights.readinessSummary}
                  </div>
                </>
              ) : null}
            </div>

            <div className="mt-4 pt-3 border-t border-[#F0ECE1] flex items-center justify-between text-[11px] dark:border-white/10">
              <span className="text-[#5B6479] dark:text-slate-400">
                Selection Chance:{' '}
                <strong className="text-[#061B36] dark:text-white">
                  {insights ? `${insights.selectionChancePercentage}%` : '—'}
                </strong>
              </span>
              <Link
                href={`/dashboard/opportunities/${activeFeatured.id}`}
                className="font-bold text-[#D6952F] hover:underline no-underline"
              >
                Full CV Plan →
              </Link>
            </div>
          </div>

          {/* COLUMN 3: RECOMMENDED FOR YOU */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div>
              <div className="flex items-center gap-2">
                <HiAcademicCap className="h-4 w-4 text-[#061B36] dark:text-[#F0C27B]" />
                <h2 className="text-sm font-extrabold text-[#061B36] dark:text-white">
                  Recommended for You
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-[#5B6479] dark:text-slate-400">
                Build the skills to be a stronger fit.
              </p>

              {insightsLoading ? (
                <div className="mt-4 space-y-2.5">
                  <Skeleton className="h-16 rounded-xl" />
                  <Skeleton className="h-16 rounded-xl" />
                  <Skeleton className="h-16 rounded-xl" />
                </div>
              ) : insights?.recommendedCourses?.length ? (
                <div className="mt-4 space-y-2.5">
                  {insights.recommendedCourses.slice(0, 3).map((course) => (
                    <a
                      key={course.title}
                      href={getCourseSearchUrl(course.searchQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-3 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] p-3 transition hover:border-[#D6952F] hover:bg-white dark:border-[#1E3557] dark:bg-[#08172E] dark:hover:bg-[#102645] no-underline"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B]">
                          <HiAcademicCap className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#061B36] group-hover:text-[#B37517] dark:text-white dark:group-hover:text-[#F0C27B]">
                            {course.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-[#5B6479] dark:text-slate-400">
                            {course.provider}
                          </p>
                        </div>
                      </div>
                      <HiArrowTopRightOnSquare className="h-4 w-4 shrink-0 text-[#8C9AC0] group-hover:text-[#D6952F]" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-xs text-[#5B6479] dark:text-slate-400">
                  Select an opportunity to load tailored course recommendations.
                </p>
              )}
            </div>

            {insights?.recommendedSkills?.length ? (
              <div className="mt-4 pt-3 border-t border-[#F0ECE1] flex flex-wrap gap-1.5 dark:border-white/10">
                {insights.recommendedSkills.slice(0, 4).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] font-semibold text-[#061B36] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          4. BOTTOM TABBED OPPORTUNITY STRIP
          ══════════════════════════════════════════════════════════════════ */}
      <section className="rounded-2xl border border-[#E9E5DC] bg-white p-4 sm:p-5 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE1] pb-3 dark:border-white/10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBottomTab('similar')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                bottomTab === 'similar'
                  ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                  : 'text-[#5B6479] hover:text-[#061B36] dark:text-slate-300'
              }`}
            >
              <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
              <span>Recommended Opportunities ({similarList.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setBottomTab('saved')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                bottomTab === 'saved'
                  ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                  : 'text-[#5B6479] hover:text-[#061B36] dark:text-slate-300'
              }`}
            >
              <HiOutlineHeart className="h-3.5 w-3.5" />
              <span>Saved Jobs ({savedJobs.length})</span>
            </button>
          </div>

          <Link
            href="/opportunities"
            className="text-xs font-bold text-[#D6952F] hover:underline no-underline"
          >
            Explore all roles →
          </Link>
        </div>

        {bottomCards.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#5B6479] dark:text-slate-400">
            {bottomTab === 'saved'
              ? 'No saved jobs yet. Click Save on any opportunity to bookmark it here.'
              : 'No additional opportunities match the current filter.'}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {bottomCards.map((o) => {
              const isSelected = activeFeatured?.id === o.id;
              const isSaved = savedIds.has(o.id);
              return (
                <div
                  key={o.id}
                  onClick={() => setSelectedOpp(o)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedOpp(o);
                    }
                  }}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#D6952F] bg-[#FFFDF7] ring-2 ring-[#D6952F]/20 dark:bg-[#13294B]'
                      : 'border-[#E9E5DC] bg-[#FAF8F5] hover:border-[#D6952F]/60 hover:bg-white dark:border-[#1E3557] dark:bg-[#08172E] dark:hover:bg-[#102645]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-1 text-xs sm:text-sm font-extrabold text-[#061B36] dark:text-white">
                      {o.title}
                    </h3>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveJob(o);
                      }}
                      aria-label={isSaved ? 'Unsave job' : 'Save job'}
                      className="shrink-0 text-[#8C9AC0] hover:text-rose-500 cursor-pointer"
                    >
                      {isSaved ? (
                        <HiHeart className="h-4 w-4 text-rose-500" />
                      ) : (
                        <HiOutlineHeart className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {o.industry && (
                    <p className="mt-1.5 flex items-center gap-1.5 truncate text-[11px] text-[#5B6479] dark:text-slate-400">
                      <HiBuildingOffice2 className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                      <span className="truncate">{o.industry}</span>
                    </p>
                  )}
                  <p className="mt-1 flex items-center gap-1.5 truncate text-[11px] text-[#5B6479] dark:text-slate-400">
                    <HiMapPin className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                    <span className="truncate">{o.location || o.country || 'Global'}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 truncate text-[11px] font-semibold text-[#061B36] dark:text-slate-200">
                    <HiBanknotes className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                    <span className="truncate">
                      {isMeaningful(o.salary)
                        ? o.salary
                        : hasExperience(o.experienceText, o.minExperience, o.maxExperience)
                          ? displayExperience(o.experienceText, o.minExperience, o.maxExperience)
                          : 'Executive Mandate'}
                    </span>
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
