'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  HiArrowRight,
  HiBolt,
  HiBriefcase,
  HiBuildingOffice2,
  HiCheckCircle,
  HiEye,
  HiMagnifyingGlass,
  HiMapPin,
  HiPauseCircle,
  HiPlayCircle,
  HiPlusCircle,
} from 'react-icons/hi2';
import {
  RecruiterJobStatus,
  VAULT_OPTIONS,
  useRecruiterDashboard,
} from '@/components/recruiter-components/dashboard/recruiter-dashboard-context';
import { useToast } from '@/components/ui';

function statusPillClass(status: RecruiterJobStatus): string {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'PAUSED':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-500/30';
    case 'DRAFT':
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-slate-300 dark:border-white/15';
    case 'CLOSED':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-500/30';
  }
}

export default function RecruiterDashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { profile, jobs, updateJobStatus } = useRecruiterDashboard();
  const [searchQuery, setSearchQuery] = useState('');

  const firstName = profile.contactName.trim().split(/\s+/)[0] || 'Recruiter';
  const activeCount = jobs.filter((j) => j.status === 'ACTIVE').length;
  const activeVaultsCount = new Set(
    jobs.filter((j) => j.status === 'ACTIVE').map((j) => j.vaultName),
  ).size;
  const totalViews = jobs.reduce((sum, j) => sum + j.viewsCount, 0);

  const profileCompleteness = useMemo(() => {
    const checks = [
      Boolean(profile.companyName.trim()),
      Boolean(profile.contactName.trim()),
      Boolean(profile.workEmail.trim()),
      Boolean(profile.phone.trim()),
      Boolean(profile.address.trim()),
      Boolean(profile.companySize),
      Boolean(profile.about.trim()),
      Boolean(profile.website.trim()),
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }, [profile]);

  const recentJobs = useMemo(() => jobs.slice(0, 4), [jobs]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(
      q ? `/recruiter/dashboard/jobs?q=${encodeURIComponent(q)}` : '/recruiter/dashboard/jobs',
    );
  };

  const handleToggleActive = (id: string, current: RecruiterJobStatus) => {
    const next: RecruiterJobStatus = current === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    updateJobStatus(id, next);
    showToast(
      next === 'ACTIVE' ? 'Mandate activated and visible in vault.' : 'Mandate paused.',
      'success',
    );
  };

  return (
    <div className="space-y-5">
      {/* 1. Command Header matching candidate dashboard */}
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
                Manage open mandates, monitor vault reach, and keep {profile.companyName} ready for direct candidates.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/recruiter/dashboard/profile"
                className="rounded-xl border border-[#DCE3EE] bg-white px-3.5 py-2 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
              >
                Company Profile
              </Link>
              <Link
                href="/recruiter/dashboard/post-job"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] px-3.5 py-2 text-xs font-bold text-[#F0C27B] shadow-2xs transition hover:bg-[#102E57] no-underline"
              >
                <HiPlusCircle className="h-4 w-4" />
                <span>Post New Job</span>
              </Link>
            </div>
          </div>

          <form onSubmit={handleQuickSearch} className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2 rounded-2xl border border-[#DCE3EE] bg-white px-3 py-1.5 shadow-xs focus-within:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E]">
              <HiMagnifyingGlass className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posted jobs by title, vault, skill, or location..."
                className="w-full bg-transparent py-1 text-base sm:text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="rounded-2xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-5 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] cursor-pointer"
            >
              Search Mandates
            </button>
          </form>
        </div>
      </section>

      {/* 2. KPI Metrics Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 sm:p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B6479] dark:text-slate-400">Active Jobs</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <HiBriefcase className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#061B36] dark:text-white">
            {activeCount}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
            {jobs.length} total mandates listed
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 sm:p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B6479] dark:text-slate-400">Active Vaults</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
              <HiBolt className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#061B36] dark:text-white">
            {activeVaultsCount} / {VAULT_OPTIONS.length}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
            Curated vaults currently reached
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 sm:p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B6479] dark:text-slate-400">Mandate Views</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
              <HiEye className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#061B36] dark:text-white">
            {totalViews.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
            Verified subscriber impressions
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 sm:p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5B6479] dark:text-slate-400">Company Profile</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF4FC] text-[#061B36] dark:bg-white/10 dark:text-[#F0C27B]">
              <HiBuildingOffice2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#061B36] dark:text-white">
            {profileCompleteness}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#D6952F] to-[#F0C27B]"
              style={{ width: `${profileCompleteness}%` }}
            />
          </div>
        </div>
      </section>

      {/* 3. Main Workspace Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Posted Mandates */}
        <div className="lg:col-span-8 rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F0EBE1] dark:border-white/10">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white">
                Recent Posted Jobs
              </h2>
              <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                Track active mandates or update status directly from your desk.
              </p>
            </div>
            <Link
              href="/recruiter/dashboard/jobs"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#C8842D] hover:text-[#9B641B] dark:text-[#F0C27B] no-underline"
            >
              <span>View All Jobs</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-bold text-[#061B36] dark:text-white">No jobs posted yet</p>
              <p className="mt-1 text-xs text-[#5B6479] dark:text-slate-400">
                Publish your first mandate into one of our segmented Opportunity Vaults.
              </p>
              <Link
                href="/recruiter/dashboard/post-job"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] px-4 py-2 text-xs font-bold text-[#F0C27B] no-underline"
              >
                <HiPlusCircle className="h-4 w-4" />
                <span>Post a Job Free</span>
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#F0EBE1] dark:divide-white/10">
              {recentJobs.map((job) => (
                <div
                  key={job.id}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-[#061B36] dark:text-white truncate">
                        {job.title}
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusPillClass(
                          job.status,
                        )}`}
                      >
                        {job.status}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5B6479] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-medium text-[#C8842D] dark:text-[#F0C27B]">
                        <HiBolt className="h-3.5 w-3.5" />
                        {job.vaultName}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <HiMapPin className="h-3.5 w-3.5" />
                        {job.location}
                      </span>
                      <span>
                        {job.viewsCount} views · {job.experienceRange}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {job.status !== 'CLOSED' && (
                      <button
                        type="button"
                        onClick={() => handleToggleActive(job.id, job.status)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#DCE3EE] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-200 transition cursor-pointer"
                      >
                        {job.status === 'ACTIVE' ? (
                          <>
                            <HiPauseCircle className="h-3.5 w-3.5 text-amber-600" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <HiPlayCircle className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Activate</span>
                          </>
                        )}
                      </button>
                    )}
                    <Link
                      href="/recruiter/dashboard/jobs"
                      className="rounded-xl border border-[#E9E5DC] px-3 py-1.5 text-xs font-bold text-[#5B6479] hover:text-[#061B36] dark:border-[#1E3557] dark:text-slate-300 dark:hover:text-white no-underline"
                    >
                      Manage
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Company Snapshot & Vault Coverage */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C8842D] dark:text-[#F0C27B]">
                  {profile.companyType === 'consultancy'
                    ? 'Consultancy Partner'
                    : 'Direct Employer'}
                </p>
                <h2 className="mt-1 text-base font-extrabold text-[#061B36] dark:text-white">
                  {profile.companyName}
                </h2>
                <p className="mt-0.5 text-xs text-[#5B6479] dark:text-slate-400">
                  {profile.companySize} · {profile.industry}
                </p>
              </div>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                <HiCheckCircle className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-4 pt-4 border-t border-[#F0EBE1] dark:border-white/10 space-y-2 text-xs text-[#5B6479] dark:text-slate-300">
              <p>
                <span className="font-bold text-[#061B36] dark:text-white">Primary Contact:</span>{' '}
                {profile.contactName}
              </p>
              <p className="break-all">
                <span className="font-bold text-[#061B36] dark:text-white">Email:</span>{' '}
                {profile.workEmail}
              </p>
              <p>
                <span className="font-bold text-[#061B36] dark:text-white">Location:</span>{' '}
                {profile.address}
              </p>
            </div>

            <Link
              href="/recruiter/dashboard/profile"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#FAF8F5] py-2.5 text-xs font-bold text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-[#F0C27B] transition no-underline"
            >
              <span>Update Company Profile</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <h3 className="text-sm font-extrabold text-[#061B36] dark:text-white">
              Vault Coverage
            </h3>
            <p className="mt-1 text-xs text-[#5B6479] dark:text-slate-400">
              Active job distribution across Gravitas Edge vaults.
            </p>
            <div className="mt-3.5 space-y-2.5">
              {VAULT_OPTIONS.map((vault) => {
                const count = jobs.filter((j) => j.vaultName === vault && j.status === 'ACTIVE').length;
                return (
                  <div key={vault} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#334155] dark:text-slate-300 truncate pr-2">
                      {vault}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        count > 0
                          ? 'bg-[#FDF4E6] text-[#B37517] dark:bg-[#D6952F]/20 dark:text-[#F0C27B]'
                          : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400'
                      }`}
                    >
                      {count} active
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
