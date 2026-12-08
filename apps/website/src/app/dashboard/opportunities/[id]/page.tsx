'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { canGoBackInApp, goBackInApp, useCanGoBack } from '@/lib/navigation';
import {
  fetchOpportunities,
  fetchOpportunity,
  fetchOpportunityInsights,
  OpportunityInsightsResponse,
} from '@/lib/services';
import { Opportunity } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import { Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import {
  canRevealCompanyExperience,
  isCompanyWithheld,
  isExperienceWithheld,
} from '@/lib/opportunity-access';
import {
  displayExperience,
  formatDate,
  hasExperience,
  isMeaningful,
  titleCase,
} from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';
import { getCourseSearchUrl } from '@/lib/brand';
import { buildApplyMailto, extractEmail } from '@job-portal/shared';
import {
  HiAcademicCap,
  HiArrowLeft,
  HiArrowPath,
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiBanknotes,
  HiBookmark,
  HiBriefcase,
  HiBuildingOffice2,
  HiCheckBadge,
  HiClock,
  HiDocumentArrowUp,
  HiGlobeAlt,
  HiLockClosed,
  HiLockOpen,
  HiMapPin,
  HiOutlineBookmark,
  HiSparkles,
  HiUserCircle,
  HiXMark,
} from 'react-icons/hi2';

const SAVED_JOBS_KEY = 'ge_saved_opportunities';

function readSavedIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(SAVED_JOBS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed.map((o: Opportunity) => o.id) : []);
  } catch {
    return new Set();
  }
}

function toggleSavedOpportunity(opp: Opportunity): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(SAVED_JOBS_KEY);
    const list: Opportunity[] = raw ? JSON.parse(raw) : [];
    const exists = Array.isArray(list) && list.some((o) => o.id === opp.id);
    const next = exists ? list.filter((o) => o.id !== opp.id) : [opp, ...(Array.isArray(list) ? list : [])];
    window.localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('ge-saved-jobs-updated'));
    return !exists;
  } catch {
    return false;
  }
}

export default function DashboardOpportunityWorkspacePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const id = params?.id;
  const { user, loading: authLoading } = useAuth();

  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [allOpportunities, setAllOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [insights, setInsights] = useState<OpportunityInsightsResponse | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsError, setInsightsError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [recommendedDrawerOpen, setRecommendedDrawerOpen] = useState(false);

  useEffect(() => {
    if (!recommendedDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setRecommendedDrawerOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [recommendedDrawerOpen]);

  useEffect(() => {
    if (!id) return;
    setIsSaved(readSavedIds().has(id));
  }, [id]);

  const hasVaultAccess = useMemo(() => {
    return Boolean(
      user?.subscriptions?.some(
        (s) => s.status === 'ACTIVE' && new Date(s.endDate).getTime() > Date.now(),
      ),
    );
  }, [user]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setInsights(null);
    setInsightsError('');

    Promise.all([
      fetchOpportunity(id),
      fetchOpportunities({ limit: 30, sortBy: 'createdAt', sortOrder: 'desc' }),
    ])
      .then(([opp, listRes]) => {
        if (cancelled) return;
        setOpportunity(opp);
        setAllOpportunities(Array.isArray(listRes?.items) ? listRes.items : []);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const loadAiInsights = useCallback(async () => {
    if (!id || !user) return;
    setInsightsLoading(true);
    setInsightsError('');
    try {
      const data = await fetchOpportunityInsights(id);
      setInsights(data);
    } catch (err) {
      setInsightsError(getErrorMessage(err));
    } finally {
      setInsightsLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    if (!authLoading && opportunity && user) {
      loadAiInsights();
    }
  }, [authLoading, opportunity, user, loadAiInsights]);

  const relatedOpportunities = useMemo(() => {
    if (!opportunity) return allOpportunities.slice(0, 8);
    const others = allOpportunities.filter((item) => item.id !== opportunity.id);
    const scored = others.map((item) => {
      let score = 0;
      if (opportunity.industry && item.industry === opportunity.industry) score += 2;
      if (opportunity.country && item.country === opportunity.country) score += 1;
      return { item, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.item).slice(0, 8);
  }, [allOpportunities, opportunity]);

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <Skeleton className="h-[520px] rounded-2xl xl:col-span-8" />
          <Skeleton className="h-[520px] rounded-2xl xl:col-span-4" />
        </div>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ErrorState
          message={error || 'Opportunity not found'}
          onRetry={() => window.location.reload()}
        />
        <div className="mt-4 text-center">
          <Link
            href="/dashboard"
            onClick={(e) => {
              if (canGoBackInApp()) {
                e.preventDefault();
                router.back();
              }
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D6952F] hover:underline"
          >
            <HiArrowLeft className="h-4 w-4" />
            {hasPrevPage ? 'Back' : 'Back to Dashboard'}
          </Link>
        </div>
      </div>
    );
  }

  const canReveal = canRevealCompanyExperience(opportunity, hasVaultAccess);
  const companyHidden = isCompanyWithheld(opportunity, hasVaultAccess);
  const expHidden = isExperienceWithheld(opportunity, hasVaultAccess);
  const email = extractEmail(opportunity.applicationContact, opportunity.applicationUrl);
  const isUnlocked = Boolean(opportunity.isFullAccess || hasVaultAccess);

  return (
    <div className="space-y-6">
      {/* ───────────────────────────────────────────────────────────
          EXECUTIVE HEADER BANNER (ALIGNED WITH DASHBOARD)
          ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#DCE5F2] bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE] to-[#E6EFFB] p-4 sm:p-6 shadow-xs dark:border-[#1E3557] dark:from-[#0B1F3A] dark:via-[#0D2340] dark:to-[#091A31]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-3/5 opacity-70 dark:opacity-45 bg-cover bg-center [mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)]"
          style={{ backgroundImage: "url('/images/vault_uae_global.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE]/70 to-transparent dark:from-[#0B1F3A] dark:via-[#0D2340]/70 dark:to-transparent"
        />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => goBackInApp(router, '/dashboard')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white/90 px-3 py-1.5 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white cursor-pointer"
              >
                <HiArrowLeft className="h-3.5 w-3.5 text-[#D6952F]" />
                {hasPrevPage ? 'Back' : 'Back to Dashboard'}
              </button>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F2] bg-white/85 px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#9C6424] shadow-2xs dark:border-[#1E3557] dark:bg-[#08172E]/85 dark:text-[#F0C27B]">
                <HiSparkles className="h-3 w-3 shrink-0 text-[#D6952F]" />
                Executive Opportunity Workspace
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  isUnlocked
                    ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-[#9C6424] dark:text-[#F0C27B]'
                }`}
              >
                {isUnlocked ? (
                  <>
                    <HiLockOpen className="h-3 w-3" /> Unlocked Role
                  </>
                ) : (
                  <>
                    <HiLockClosed className="h-3 w-3" /> Protected Preview
                  </>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setRecommendedDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white/90 px-3.5 py-2 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white cursor-pointer"
              >
                <HiBriefcase className="h-3.5 w-3.5 text-[#D6952F]" />
                <span>Recommended Jobs</span>
                {relatedOpportunities.length > 0 && (
                  <span className="rounded-full bg-[#D6952F]/15 px-1.5 py-0.5 text-[10px] font-extrabold text-[#9C6424] dark:text-[#F0C27B]">
                    {relatedOpportunities.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsSaved(toggleSavedOpportunity(opportunity))}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold shadow-2xs transition cursor-pointer ${
                  isSaved
                    ? 'border-[#D6952F] bg-[#FFF9EC] text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                    : 'border-[#DCE3EE] bg-white/90 text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white'
                }`}
              >
                {isSaved ? (
                  <HiBookmark className="h-3.5 w-3.5 text-[#D6952F]" />
                ) : (
                  <HiOutlineBookmark className="h-3.5 w-3.5" />
                )}
                <span>{isSaved ? 'Saved' : 'Save Job'}</span>
              </button>

              {isUnlocked && email ? (
                <a
                  href={buildApplyMailto(email, {
                    title: opportunity.title,
                    company: canReveal ? opportunity.company : undefined,
                  })}
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
                >
                  Apply Directly
                  <HiArrowRight className="h-3.5 w-3.5" />
                </a>
              ) : isUnlocked && opportunity.applicationUrl ? (
                <a
                  href={opportunity.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
                >
                  Open Application
                  <HiArrowTopRightOnSquare className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link
                  href="/vaults"
                  className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-[#061B36] px-4 py-2 text-xs font-bold text-[#F0C27B] shadow-2xs transition hover:bg-[#102E57] no-underline"
                >
                  Unlock Access
                  <HiArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>

          <div>
            <h1 className="font-sans text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#061B36] dark:text-white break-words">
              {opportunity.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-[#334155] dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <HiGlobeAlt className="h-4 w-4 text-[#D6952F]" />
                {opportunity.location
                  ? `${opportunity.location}${opportunity.country ? `, ${opportunity.country}` : ''}`
                  : opportunity.country || 'Global'}
              </span>
              {opportunity.industry && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="inline-flex items-center gap-1.5">
                    <HiBriefcase className="h-4 w-4 text-[#D6952F]" />
                    {opportunity.industry}
                  </span>
                </>
              )}
              {(opportunity.publishedDate || opportunity.createdAt) && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span>
                    Posted {formatDate(opportunity.publishedDate || opportunity.createdAt)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Responsive Workspace Layout (Recommended Jobs opens via Right-Side Drawer) */}
      <div className="grid grid-cols-1 gap-5 sm:gap-6 xl:grid-cols-12 items-start">
          {/* ───────────────────────────────────────────────────────────
              MAIN COLUMN: OPPORTUNITY DETAILS + AI PROFILE ENHANCEMENT
              ─────────────────────────────────────────────────────────── */}
          <main className="space-y-5 sm:space-y-6 xl:col-span-8 min-w-0">
            {/* 1. Opportunity Details Section */}
            <section className="rounded-2xl sm:rounded-3xl border border-[#DCE5F2] bg-white p-4 shadow-xs sm:p-6 lg:p-7 dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2F7] pb-4 dark:border-[#1E3557]">
                <h2 className="font-sans text-base font-extrabold text-[#061B36] dark:text-white">
                  Role Specifications &amp; Brief
                </h2>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Executive Requisition
                </span>
              </div>

              {/* Key Metadata Grid */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl border border-[#DCE5F2] bg-[#F8FAFD] p-3.5 dark:border-[#1E3557] dark:bg-[#081B33]">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#D6952F] dark:bg-[#152943]">
                    <HiBuildingOffice2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Organization
                    </span>
                    <span className="block truncate text-xs font-bold text-[#061B36] dark:text-white">
                      {companyHidden
                        ? 'Protected (Unlock via Vault)'
                        : opportunity.company || 'Confidential Client'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border border-[#DCE5F2] bg-[#F8FAFD] p-3.5 dark:border-[#1E3557] dark:bg-[#081B33]">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#D6952F] dark:bg-[#152943]">
                    <HiClock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Experience
                    </span>
                    <span className="block truncate text-xs font-bold text-[#061B36] dark:text-white">
                      {expHidden
                        ? 'Tier Protected'
                        : hasExperience(
                              opportunity.experienceText,
                              opportunity.minExperience,
                              opportunity.maxExperience,
                            )
                          ? displayExperience(
                              opportunity.experienceText,
                              opportunity.minExperience,
                              opportunity.maxExperience,
                            )
                          : 'Executive Level'}
                    </span>
                  </div>
                </div>

                {opportunity.industry && (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#DCE5F2] bg-[#F8FAFD] p-3.5 dark:border-[#1E3557] dark:bg-[#081B33]">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#D6952F] dark:bg-[#152943]">
                      <HiBriefcase className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                        Industry
                      </span>
                      <span className="block truncate text-xs font-bold text-[#061B36] dark:text-white">
                        {opportunity.industry}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 rounded-2xl border border-[#DCE5F2] bg-[#F8FAFD] p-3.5 dark:border-[#1E3557] dark:bg-[#081B33]">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#D6952F] dark:bg-[#152943]">
                    <HiBanknotes className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Compensation
                    </span>
                    <span className="block truncate text-xs font-bold text-[#061B36] dark:text-white">
                      {isMeaningful(opportunity.salary) ? opportunity.salary : 'Executive Package'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Description & Details */}
              <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#4A5568] dark:text-slate-300 break-words">
                {opportunity.description && (
                  <div>
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#061B36] dark:text-[#F0C27B]">
                      Role Overview
                    </h2>
                    <p className="mt-2 whitespace-pre-line break-words">{opportunity.description}</p>
                  </div>
                )}

                {isMeaningful(opportunity.qualification) && (
                  <div>
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#061B36] dark:text-[#F0C27B]">
  Qualifications &amp; Role Scope
</h2>
                    <p className="mt-2 whitespace-pre-line break-words">{opportunity.qualification}</p>
                  </div>
                )}
              </div>

              {/* Direct Application / Unlock Box */}
              <div className="mt-6 rounded-2xl border border-[#D6952F]/40 bg-gradient-to-r from-[#061B36] to-[#0D2B52] p-4 sm:p-5 text-white">
                {isUnlocked ? (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                        <HiLockOpen className="h-4 w-4 shrink-0" />
                        Direct Hiring Pathway Unlocked
                      </span>
                      <p className="mt-1 text-xs text-[#C9D3EA] break-words">
                        {opportunity.applicationContact ||
                          'Direct executive contact is active for your subscription.'}
                      </p>
                    </div>
                    {email ? (
                      <a
                        href={buildApplyMailto(email, {
                          title: opportunity.title,
                          company: canReveal ? opportunity.company : undefined,
                        })}
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D6952F] px-4 py-2.5 text-xs font-extrabold text-[#061B36] transition hover:bg-[#F0C27B]"
                      >
                        Apply Directly
                        <HiArrowRight className="h-3.5 w-3.5" />
                      </a>
                    ) : opportunity.applicationUrl ? (
                      <a
                        href={opportunity.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D6952F] px-4 py-2.5 text-xs font-extrabold text-[#061B36] transition hover:bg-[#F0C27B]"
                      >
                        Open Application
                        <HiArrowTopRightOnSquare className="h-3.5 w-3.5" />
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F0C27B]">
                        <HiLockClosed className="h-4 w-4 shrink-0" />
                        Direct Hiring Contact Protected
                      </span>
                      <p className="mt-1 text-xs text-[#C9D3EA]">
                        Activate a matching vault plan to reveal verified recruiter emails and apply
                        directly.
                      </p>
                    </div>
                    <Link
                      href="/vaults"
                      className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D6952F] px-4 py-2.5 text-xs font-extrabold text-[#061B36] transition hover:bg-[#F0C27B]"
                    >
                      Unlock Access
                      <HiArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </section>

            {/* 2. AI Profile Enhancement Section */}
            <section className="rounded-2xl sm:rounded-3xl border border-[#DCE5F2] bg-white p-4 shadow-xs sm:p-6 lg:p-7 dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF2F7] pb-4 dark:border-[#1E3557]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B]">
                    <HiUserCircle className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold text-[#061B36] dark:text-white">
                        AI Profile Enhancement
                      </h2>
                      {insights && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D6952F]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#9C6424] dark:text-[#F0C27B]">
                          <HiSparkles className="h-3 w-3" />
                          {insights.source === 'ai' ? 'AI Personalized' : 'Smart Match'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#5B6479] dark:text-slate-400">
                      Tailored to your profile &amp; resume before reaching out to the hiring desk.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {user && (
                    <button
                      type="button"
                      onClick={loadAiInsights}
                      disabled={insightsLoading}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#061B36] transition hover:border-[#D6952F] disabled:opacity-50 dark:border-[#1E3557] dark:bg-[#081B33] dark:text-[#F0C27B] cursor-pointer"
                    >
                      <HiArrowPath
                        className={`h-3.5 w-3.5 ${insightsLoading ? 'animate-spin' : ''}`}
                      />
                      {insightsLoading ? 'Analyzing...' : 'Refresh AI'}
                    </button>
                  )}
                  <Link href="/dashboard/profile">
                    <Button size="sm" variant="outline" className="text-xs">
                      Update Profile →
                    </Button>
                  </Link>
                </div>
              </div>

              {!user ? (
                <div className="mt-5 rounded-2xl border border-[#D6952F]/35 bg-[#FFF9ED] p-4 text-xs text-[#4A5568] dark:border-[#D6952F]/25 dark:bg-[#081B33] dark:text-slate-300">
                  Sign in to generate AI-personalized profile enhancements, skill gaps, and course
                  recommendations based on your resume.
                </div>
              ) : insightsLoading && !insights ? (
                <div className="mt-5 space-y-3">
                  <Skeleton className="h-14 rounded-2xl" />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Skeleton className="h-28 rounded-2xl" />
                    <Skeleton className="h-28 rounded-2xl" />
                  </div>
                </div>
              ) : insightsError && !insights ? (
                <div className="mt-5">
                  <ErrorState message={insightsError} onRetry={loadAiInsights} />
                </div>
              ) : insights ? (
                <>
                  {/* 3-Metric Recruiter Scoreboard: Match %, Improve %, Selection Chance % */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-3.5 dark:border-emerald-500/20 dark:bg-emerald-500/[0.07]">
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        <span>Profile Match</span>
                        <span className="text-sm font-extrabold">{insights.matchPercentage}%</span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-500/20">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                          style={{ width: `${insights.matchPercentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#D6952F]/35 bg-[#D6952F]/[0.06] p-3.5 dark:border-[#D6952F]/25 dark:bg-[#D6952F]/[0.08]">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#B37517] dark:text-[#F0C27B]">
                        <span>Need to Improve</span>
                        <span className="text-sm font-extrabold">
                          {insights.improvementNeededPercentage}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#D6952F]/20">
                        <div
                          className="h-full rounded-full bg-[#D6952F] transition-all duration-700"
                          style={{ width: `${insights.improvementNeededPercentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#061B36]/15 bg-[#061B36]/[0.04] p-3.5 dark:border-white/15 dark:bg-white/[0.05]">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#061B36] dark:text-white">
                        <span>Selection Chance</span>
                        <span className="text-sm font-extrabold">
                          {insights.selectionChancePercentage}% · {insights.selectionChanceLabel}
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#061B36]/15 dark:bg-white/15">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#061B36] to-[#D6952F] transition-all duration-700 dark:from-[#D6952F] dark:to-[#F0C27B]"
                          style={{ width: `${insights.selectionChancePercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl border border-[#DCE5F2] bg-[#F8FAFD] px-3.5 py-2.5 text-xs font-medium text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-200">
                    <span className="font-bold text-[#B37517] dark:text-[#F0C27B]">
                      AI Verdict:{' '}
                    </span>
                    {insights.readinessSummary}
                  </p>

                  {/* Clear 2-Column Comparison: Matching vs Missing in Resume */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {/* Matching in Resume */}
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.04] p-4 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06]">
                      <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        <HiCheckBadge className="h-4 w-4 shrink-0" />
                        Matching in Your Resume
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {insights.matchingInResume.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs font-medium leading-snug text-[#061B36] dark:text-slate-200"
                          >
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Missing in Resume */}
                    <div className="rounded-2xl border border-[#D6952F]/35 bg-[#D6952F]/[0.05] p-4 dark:border-[#D6952F]/25 dark:bg-[#D6952F]/[0.07]">
                      <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B37517] dark:text-[#F0C27B]">
                        <HiSparkles className="h-4 w-4 shrink-0" />
                        Missing / Add to Resume
                      </h3>
                      <ul className="mt-2.5 space-y-2">
                        {insights.missingInResume.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs font-medium leading-snug text-[#061B36] dark:text-slate-200"
                          >
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6952F]" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Senior Recruiter Resume Improvement Plan */}
                  <div className="mt-5">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#061B36] dark:text-[#F0C27B]">
                      Resume Improvement Plan
                    </h3>
                    <div className="mt-3 space-y-3">
                      {insights.profileEnhancements.map((item) => (
                        <div
                          key={item.title}
                          className="rounded-2xl border border-[#DCE5F2] bg-[#F8FAFD] p-4 dark:border-[#1E3557] dark:bg-[#081B33]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#061B36] dark:text-white">
                              <HiCheckBadge className="h-4 w-4 shrink-0 text-emerald-600" />
                              <span>{item.title}</span>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                item.impact === 'High'
                                  ? 'bg-[#D6952F]/15 text-[#9C6424] dark:text-[#F0C27B]'
                                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              }`}
                            >
                              {item.impact} Impact
                            </span>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#4A5568] dark:text-slate-300">
                            {item.action}
                          </p>
                          {item.exampleText && (
                            <div className="mt-2.5 rounded-xl border border-dashed border-[#D6952F]/40 bg-white px-3 py-2 text-[11px] leading-relaxed text-[#061B36] dark:border-[#D6952F]/30 dark:bg-[#0E2340] dark:text-slate-200">
                              <span className="font-bold text-[#B37517] dark:text-[#F0C27B]">
                                Suggested CV Wording:{' '}
                              </span>
                              {item.exampleText}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D6952F]/30 bg-[#FFF9ED] p-4 dark:border-[#D6952F]/25 dark:bg-[#081B33]">
                <div className="flex items-center gap-2.5">
                  <HiDocumentArrowUp className="h-5 w-5 shrink-0 text-[#D6952F]" />
                  <div>
                    <p className="text-xs font-bold text-[#061B36] dark:text-white">
                      Keep your latest CV ready for direct outreach
                    </p>
                    <p className="text-[11px] text-[#5B6479] dark:text-slate-400">
                      Manage or upload an updated executive resume in your vault profile.
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard/resumes"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1 rounded-xl bg-[#061B36] px-3.5 py-2 text-xs font-bold text-[#F0C27B] transition hover:bg-[#0D2B52]"
                >
                  Manage Resumes
                  <HiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          </main>

          {/* ───────────────────────────────────────────────────────────
              RIGHT SIDEBAR: RECOMMENDED JOBS LAUNCHER + AI SKILLS & COURSES
              ─────────────────────────────────────────────────────────── */}
          <aside className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-1 xl:col-span-4 xl:sticky xl:top-20 min-w-0">
            {/* Recommended Jobs Drawer Trigger Card */}
            <div className="md:col-span-2 xl:col-span-1 relative overflow-hidden rounded-2xl border border-[#D6952F]/45 bg-gradient-to-br from-[#061B36] to-[#0D2B52] p-4 sm:p-5 text-white shadow-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#D6952F]/15 blur-xl"
              />
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D6952F]/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#F0C27B]">
                    <HiSparkles className="h-3 w-3" />
                    Curated For This Role
                  </span>
                  <h3 className="mt-2 text-sm font-extrabold text-white">
                    Recommended Jobs ({relatedOpportunities.length})
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#C9D3EA]">
                    Open the slide-over panel to compare similar executive roles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRecommendedDrawerOpen(true)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#D6952F] px-3.5 py-2 text-xs font-extrabold text-[#061B36] shadow-xs transition hover:bg-[#F0C27B] cursor-pointer"
                >
                  <span>View</span>
                  <HiArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Recommended Skills */}
            <Card className="rounded-2xl border border-[#DCE5F2] bg-white p-4 sm:p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D6952F]/15 text-[#D6952F]">
                  <HiSparkles className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#061B36] dark:text-white">
                    Recommended Skills
                  </h3>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    AI-matched competencies for this role
                  </p>
                </div>
              </div>

              {insightsLoading && !insights ? (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Skeleton className="h-7 w-28 rounded-full" />
                  <Skeleton className="h-7 w-24 rounded-full" />
                  <Skeleton className="h-7 w-32 rounded-full" />
                </div>
              ) : (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(insights?.recommendedSkills || []).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DCE5F2] bg-[#F8FAFD] px-2.5 py-1 text-[11px] font-semibold text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-200"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D6952F]" />
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </Card>

            {/* Recommended Courses */}
            <Card className="rounded-2xl border border-[#DCE5F2] bg-white p-4 sm:p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B]">
                  <HiAcademicCap className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#061B36] dark:text-white">
                    Recommended Courses
                  </h3>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    AI-curated executive upskilling
                  </p>
                </div>
              </div>

              {insightsLoading && !insights ? (
                <div className="mt-4 space-y-3">
                  <Skeleton className="h-24 rounded-2xl" />
                  <Skeleton className="h-24 rounded-2xl" />
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {(insights?.recommendedCourses || []).map((course) => (
                    <a
                      key={course.title}
                      href={getCourseSearchUrl(course.searchQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block rounded-2xl border border-[#DCE5F2] bg-[#F8FAFD] p-3.5 transition hover:border-[#D6952F] hover:bg-white dark:border-[#1E3557] dark:bg-[#081B33] dark:hover:bg-[#0C2240] no-underline"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold leading-snug text-[#061B36] group-hover:text-[#D6952F] dark:text-white">
                          {course.title}
                        </p>
                        <HiArrowTopRightOnSquare className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0] group-hover:text-[#D6952F]" />
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-[#5B6479] dark:text-slate-400">
                        {course.provider}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#5B6479] dark:text-slate-300">
                        {course.reason}
                      </p>
                      <span className="mt-2 inline-block rounded-md bg-[#D6952F]/12 px-2 py-0.5 text-[10px] font-bold text-[#9C6424] dark:text-[#F0C27B]">
                        {course.duration}
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </Card>
          </aside>
        </div>

      {/* ═════════════════════════════════════════════════════════════════
          RIGHT-SIDE SLIDE-OVER SIDEBAR: SELECTED & RECOMMENDED JOBS
          ═════════════════════════════════════════════════════════════════ */}
      <div
        role="dialog"
        aria-modal={recommendedDrawerOpen}
        aria-hidden={!recommendedDrawerOpen}
        aria-label="Recommended Jobs"
        className={`fixed inset-0 z-50 overflow-hidden transition-[visibility] duration-300 ${
          recommendedDrawerOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            recommendedDrawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setRecommendedDrawerOpen(false)}
          aria-hidden="true"
        />

        {/* Right Slide-Over Panel Container */}
        <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
          <div
            className={`w-[calc(100vw-1rem)] sm:w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-[#E9E5DC] dark:bg-[#0E2340] dark:border-[#1E3557] transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              recommendedDrawerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-[#E9E5DC] dark:border-[#1E3557] flex items-center justify-between gap-3 bg-white dark:bg-[#0E2340]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-sans text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white">
                    Recommended Jobs
                  </h2>
                  <span className="rounded-full bg-[#EEF4FC] px-2 py-0.5 text-[11px] font-bold text-[#061B36] dark:bg-[#152943] dark:text-[#F0C27B]">
                    {relatedOpportunities.length}
                  </span>
                </div>
                <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                  Similar roles matched by sector and region
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRecommendedDrawerOpen(false)}
                aria-label="Close recommended jobs sidebar"
                className="p-2 rounded-xl text-slate-400 hover:text-[#061B36] hover:bg-slate-100 transition cursor-pointer dark:hover:bg-[#152943] dark:hover:text-white shrink-0"
              >
                <HiXMark className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Current / Selected Opportunity Card */}
              <div className="relative overflow-hidden rounded-2xl border border-[#D6952F]/60 bg-gradient-to-br from-[#061B36] to-[#0D2B52] p-4 text-white shadow-sm">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#D6952F]/15 blur-xl"
                />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D6952F] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#061B36]">
                    <HiSparkles className="h-3 w-3" />
                    Current Role
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#F0C27B]">
                    {isUnlocked ? (
                      <>
                        <HiLockOpen className="h-3.5 w-3.5" /> Unlocked
                      </>
                    ) : (
                      <>
                        <HiLockClosed className="h-3.5 w-3.5" /> Locked
                      </>
                    )}
                  </span>
                </div>
                <h3 className="relative z-10 mt-3 text-sm font-extrabold leading-snug text-white">
                  {opportunity.title}
                </h3>
                <div className="relative z-10 mt-2.5 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-2.5 text-[11px] text-[#C9D3EA]">
                  <span className="inline-flex items-center gap-1">
                    <HiMapPin className="h-3.5 w-3.5 text-[#F0C27B]" />
                    {opportunity.location || opportunity.country || 'Global'}
                  </span>
                  {opportunity.industry && (
                    <span className="inline-flex items-center gap-1">
                      <HiBriefcase className="h-3.5 w-3.5 text-[#F0C27B]" />
                      {opportunity.industry}
                    </span>
                  )}
                </div>
              </div>

              {/* Recommended / Related Jobs List */}
              {relatedOpportunities.length === 0 ? (
                <EmptyState
                  title="No recommended jobs"
                  description="Explore all roles in the directory."
                />
              ) : (
                <div className="space-y-2.5">
                  {relatedOpportunities.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/dashboard/opportunities/${rel.id}`}
                      onClick={() => setRecommendedDrawerOpen(false)}
                      className="group block rounded-2xl border border-[#DCE5F2] bg-[#F8FAFD] p-3.5 transition hover:border-[#D6952F] hover:bg-white dark:border-[#1E3557] dark:bg-[#081B33] dark:hover:bg-[#0C2240] no-underline"
                    >
                      <p className="text-xs sm:text-sm font-bold leading-snug text-[#061B36] group-hover:text-[#D6952F] dark:text-white line-clamp-2">
                        {rel.title}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="inline-flex items-center gap-1 truncate">
                            <HiMapPin className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                            {rel.location || rel.country || 'Global'}
                          </span>
                          {rel.industry && (
                            <span className="rounded-md bg-[#EEF4FC] px-2 py-0.5 text-[10px] font-semibold text-[#061B36] dark:bg-[#152943] dark:text-[#F0C27B] truncate max-w-[160px]">
                              {rel.industry}
                            </span>
                          )}
                        </div>
                        <HiArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0] transition-transform group-hover:translate-x-0.5 group-hover:text-[#D6952F]" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#E9E5DC] dark:border-[#1E3557] bg-[#FAF8F5] dark:bg-[#081B33] flex items-center justify-between gap-3">
              <Link
                href="/opportunities"
                onClick={() => setRecommendedDrawerOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D6952F] hover:underline no-underline"
              >
                <span>Browse All Opportunities</span>
                <HiArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRecommendedDrawerOpen(false)}
                className="text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
