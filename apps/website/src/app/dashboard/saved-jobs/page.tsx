'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  HiArrowRight,
  HiBanknotes,
  HiBookmark,
  HiBriefcase,
  HiClock,
  HiGlobeAlt,
  HiLockClosed,
  HiLockOpen,
  HiMagnifyingGlass,
  HiMapPin,
  HiSparkles,
  HiTrash,
  HiXMark,
} from 'react-icons/hi2';
import { useAuth } from '@/lib/auth';
import { Opportunity } from '@/lib/types';
import {
  displayExperience,
  formatDate,
  hasExperience,
  isMeaningful,
} from '@/lib/format';
import { canRevealCompanyExperience } from '@/lib/opportunity-access';
import { buildApplyMailto, extractEmail } from '@job-portal/shared';
import { EmptyState } from '@/components/ui';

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

export default function SavedJobsPage() {
  const { hasVaultAccess } = useAuth();
  const [savedJobs, setSavedJobs] = useState<Opportunity[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    setSavedJobs(readSavedJobs());
    setHydrated(true);
    const sync = () => setSavedJobs(readSavedJobs());
    window.addEventListener('ge-saved-jobs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('ge-saved-jobs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const removeJob = (id: string) => {
    const next = savedJobs.filter((j) => j.id !== id);
    setSavedJobs(next);
    writeSavedJobs(next);
  };

  const clearAll = () => {
    setSavedJobs([]);
    writeSavedJobs([]);
  };

  const unlockedCount = useMemo(
    () => savedJobs.filter((o) => Boolean(o.isFullAccess || hasVaultAccess)).length,
    [savedJobs, hasVaultAccess],
  );
  const lockedCount = savedJobs.length - unlockedCount;

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return savedJobs.filter((o) => {
      const unlocked = Boolean(o.isFullAccess || hasVaultAccess);
      if (accessFilter === 'unlocked' && !unlocked) return false;
      if (accessFilter === 'locked' && unlocked) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        (o.location || '').toLowerCase().includes(q) ||
        (o.country || '').toLowerCase().includes(q) ||
        (o.industry || '').toLowerCase().includes(q) ||
        (o.company || '').toLowerCase().includes(q)
      );
    });
  }, [savedJobs, searchQuery, accessFilter, hasVaultAccess]);

  return (
    <div className="space-y-6">
      {/* ─────────────────────────────────────────────────────────────
          1. EXECUTIVE HEADER BANNER
          ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCE5F2] bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE] to-[#E6EFFB] p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:from-[#0B1F3A] dark:via-[#0D2340] dark:to-[#091A31]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-3/5 opacity-70 dark:opacity-45 bg-cover bg-center [mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)]"
          style={{ backgroundImage: "url('/images/vault_uae_global.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE]/70 to-transparent dark:from-[#0B1F3A] dark:via-[#0D2340]/70 dark:to-transparent"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5F2] bg-white/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#9C6424] shadow-2xs backdrop-blur-sm dark:border-[#1E3557] dark:bg-[#08172E]/85 dark:text-[#F0C27B]">
                <HiBookmark className="h-3.5 w-3.5 text-[#D6952F]" />
                Candidate Shortlist
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#061B36]/10 px-2.5 py-1 text-[11px] font-bold text-[#061B36] dark:bg-white/10 dark:text-[#F0C27B]">
                {hydrated ? `${savedJobs.length} Saved` : 'Loading...'}
              </span>
            </div>
            <h1 className="mt-2.5 font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
              Saved Opportunities
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#334155] dark:text-slate-300 max-w-2xl">
              Review your bookmarked executive mandates, run AI profile fit analytics, and apply directly when ready.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/opportunities"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
            >
              <span>Explore Opportunities</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white/90 px-4 py-2.5 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. SEARCH & FILTER BAR
          ───────────────────────────────────────────────────────────── */}
      {savedJobs.length > 0 && (
        <div className="rounded-2xl border border-[#DCE5F2] bg-white p-4 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#8C9AC0]">
                <HiMagnifyingGlass className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter saved roles by title, location, or industry..."
                className="w-full rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] pl-10 pr-10 py-2.5 text-xs sm:text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] focus:border-[#D6952F] focus:bg-white focus:outline-none dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
                >
                  <HiXMark className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAccessFilter('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  accessFilter === 'all'
                    ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                    : 'bg-[#F8FAFD] text-[#475569] border border-[#DCE3EE] hover:bg-[#EEF4FC] dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
                }`}
              >
                All ({savedJobs.length})
              </button>
              <button
                type="button"
                onClick={() => setAccessFilter('unlocked')}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  accessFilter === 'unlocked'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#F8FAFD] text-[#475569] border border-[#DCE3EE] hover:bg-emerald-50 dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
                }`}
              >
                <HiLockOpen className="h-3.5 w-3.5" />
                Unlocked ({unlockedCount})
              </button>
              <button
                type="button"
                onClick={() => setAccessFilter('locked')}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  accessFilter === 'locked'
                    ? 'bg-[#D6952F] text-white font-bold'
                    : 'bg-[#F8FAFD] text-[#475569] border border-[#DCE3EE] hover:bg-amber-50 dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300'
                }`}
              >
                <HiLockClosed className="h-3.5 w-3.5" />
                Preview ({lockedCount})
              </button>

              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 cursor-pointer"
              >
                <HiTrash className="h-3.5 w-3.5" />
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. SAVED OPPORTUNITIES GRID
          ───────────────────────────────────────────────────────────── */}
      {!hydrated ? null : savedJobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DCE5F2] bg-white p-10 text-center dark:border-[#1E3557] dark:bg-[#0E2340]">
          <EmptyState
            icon={<HiBookmark className="h-8 w-8 text-[#D6952F]" />}
            title="No saved opportunities yet"
            description="Bookmark roles from the dashboard or opportunities directory to keep track of mandates and run AI match checks later."
            action={
              <Link
                href="/opportunities"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
              >
                Browse Opportunities
                <HiArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#DCE5F2] bg-white p-10 text-center dark:border-[#1E3557] dark:bg-[#0E2340]">
          <EmptyState
            icon={<HiMagnifyingGlass className="h-8 w-8 text-[#8C9AC0]" />}
            title="No saved jobs match your filter"
            description="Try clearing your search keyword or switching the access filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setAccessFilter('all');
                }}
                className="rounded-xl bg-[#061B36] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Reset Filters
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredJobs.map((o) => {
            const unlocked = Boolean(o.isFullAccess || hasVaultAccess);
            const canReveal = canRevealCompanyExperience(o, hasVaultAccess);
            const email = extractEmail(o.applicationContact, o.applicationUrl);

            return (
              <article
                key={o.id}
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE5F2] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#D6952F] hover:shadow-md dark:border-[#1E3557] dark:bg-[#0E2340]"
              >
                <div>
                  {/* Top Badges Row */}
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE5F2] bg-[#F8FAFD] px-2.5 py-1 text-[11px] font-semibold text-[#061B36] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-200">
                      <HiMapPin className="h-3 w-3 text-[#D6952F]" />
                      <span className="truncate max-w-[160px]">
                        {o.location
                          ? `${o.location}${o.country ? `, ${o.country}` : ''}`
                          : o.country || 'Global'}
                      </span>
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          unlocked
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-50 text-[#9C6424] dark:bg-amber-950/60 dark:text-[#F0C27B]'
                        }`}
                      >
                        {unlocked ? (
                          <>
                            <HiLockOpen className="h-3 w-3" /> Unlocked
                          </>
                        ) : (
                          <>
                            <HiLockClosed className="h-3 w-3" /> Preview
                          </>
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeJob(o.id)}
                        title="Remove from Saved Jobs"
                        aria-label="Remove from Saved Jobs"
                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#DCE3EE] bg-[#F8FAFD] text-[#D6952F] transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-[#1E3557] dark:bg-[#08172E] cursor-pointer"
                      >
                        <HiBookmark className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Role Title */}
                  <Link
                    href={`/dashboard/opportunities/${o.id}`}
                    className="mt-3 block no-underline"
                  >
                    <h2 className="font-sans text-base font-extrabold leading-snug text-[#061B36] transition-colors group-hover:text-[#D6952F] dark:text-white line-clamp-2">
                      {o.title}
                    </h2>
                  </Link>

                  {/* Metadata */}
                  <div className="mt-3 space-y-1.5 text-xs text-[#475569] dark:text-slate-300">
                    {o.industry && (
                      <div className="flex items-center gap-2">
                        <HiBriefcase className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                        <span className="truncate">{o.industry}</span>
                      </div>
                    )}
                    {hasExperience(o.experienceText, o.minExperience, o.maxExperience) && (
                      <div className="flex items-center gap-2">
                        <HiClock className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                        <span>
                          {displayExperience(o.experienceText, o.minExperience, o.maxExperience)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <HiBanknotes className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                      <span className="font-semibold text-[#061B36] dark:text-emerald-400">
                        {isMeaningful(o.salary) ? o.salary : 'Executive Package'}
                      </span>
                    </div>
                    {(o.publishedDate || o.createdAt) && (
                      <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                        <HiGlobeAlt className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                        <span>Posted {formatDate(o.publishedDate || o.createdAt)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2F7] pt-3.5 dark:border-[#1E3557]">
                  <Link
                    href={`/dashboard/opportunities/${o.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#061B36] px-3 py-1.5 text-[11px] font-bold text-[#F0C27B] transition hover:bg-[#102E57] no-underline"
                  >
                    <HiSparkles className="h-3.5 w-3.5" />
                    AI Analytics
                  </Link>

                  {unlocked && email ? (
                    <a
                      href={buildApplyMailto(email, {
                        title: o.title,
                        company: canReveal ? o.company : undefined,
                      })}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-emerald-700 no-underline"
                    >
                      Apply Directly →
                    </a>
                  ) : (
                    <Link
                      href={unlocked ? `/dashboard/opportunities/${o.id}` : '/plans'}
                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-3 py-1.5 text-[11px] font-bold text-white transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
                    >
                      {unlocked ? 'View Details' : 'Unlock Access'}
                      <HiArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
