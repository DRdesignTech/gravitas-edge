'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  HiBolt,
  HiCheckCircle,
  HiEye,
  HiMagnifyingGlass,
  HiMapPin,
  HiPauseCircle,
  HiPlayCircle,
  HiPlusCircle,
  HiTrash,
  HiXCircle,
} from 'react-icons/hi2';
import {
  RecruiterJobStatus,
  VAULT_OPTIONS,
  useRecruiterDashboard,
} from '@/components/recruiter-components/dashboard/recruiter-dashboard-context';
import { useToast } from '@/components/ui';

type FilterStatus = 'ALL' | RecruiterJobStatus;

const STATUS_TABS: { key: FilterStatus; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'PAUSED', label: 'Paused' },
  { key: 'DRAFT', label: 'Drafts' },
  { key: 'CLOSED', label: 'Closed' },
];

function statusBadge(status: RecruiterJobStatus): string {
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

export default function RecruiterJobListPage() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const { jobs, updateJobStatus, deleteJob } = useRecruiterDashboard();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('ALL');
  const [vaultFilter, setVaultFilter] = useState('ALL');

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    setQuery(paramQ);
  }, [searchParams]);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (statusFilter !== 'ALL' && job.status !== statusFilter) return false;
      if (vaultFilter !== 'ALL' && job.vaultName !== vaultFilter) return false;
      if (!q) return true;
      const haystack = [
        job.title,
        job.vaultName,
        job.location,
        job.country,
        ...job.skills,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [jobs, query, statusFilter, vaultFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<FilterStatus, number> = {
      ALL: jobs.length,
      ACTIVE: 0,
      PAUSED: 0,
      DRAFT: 0,
      CLOSED: 0,
    };
    jobs.forEach((j) => {
      counts[j.status] += 1;
    });
    return counts;
  }, [jobs]);

  const handleStatusChange = (id: string, title: string, nextStatus: RecruiterJobStatus) => {
    updateJobStatus(id, nextStatus);
    showToast(`Updated "${title}" to ${nextStatus.toLowerCase()}.`, 'success');
  };

  const handleDelete = (id: string, title: string) => {
    deleteJob(id);
    showToast(`Removed "${title}" from your job list.`, 'info');
  };

  return (
    <div className="space-y-5">
      {/* Page Title & Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#061B36] dark:text-white tracking-tight">
            Job List &amp; Mandates
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400">
            Review performance, pause or reopen active mandates, and publish new openings.
          </p>
        </div>

        <Link
          href="/recruiter/dashboard/post-job"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] hover:bg-[#102E57] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] px-4 py-2.5 text-xs font-bold text-[#F0C27B] dark:text-[#070C1B] shadow-sm transition no-underline"
        >
          <HiPlusCircle className="h-4 w-4" />
          <span>Post New Job</span>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-3.5">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] px-3 py-2 focus-within:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E]">
            <HiMagnifyingGlass className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by role title, location, skill, or vault..."
              className="w-full bg-transparent text-base sm:text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
            />
          </div>

          <select
            value={vaultFilter}
            onChange={(e) => setVaultFilter(e.target.value)}
            aria-label="Filter by vault"
            className="rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] px-3.5 py-2 text-base sm:text-xs font-semibold text-[#061B36] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white"
          >
            <option value="ALL">All Vaults</option>
            {VAULT_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#061B36] text-[#F0C27B] dark:bg-[#D6952F] dark:text-[#061B36]'
                    : 'bg-[#FAF8F5] text-[#5B6479] border border-[#E9E5DC] hover:border-[#D6952F] dark:bg-[#08172E] dark:text-slate-300 dark:border-[#1E3557]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="opacity-75">({statusCounts[tab.key]})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Job Cards List */}
      {filteredJobs.length === 0 ? (
        <div className="rounded-2xl border border-[#E9E5DC] bg-white p-10 text-center shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
          <p className="text-sm font-bold text-[#061B36] dark:text-white">
            No matching mandates found
          </p>
          <p className="mt-1 text-xs text-[#5B6479] dark:text-slate-400">
            Try clearing your search filters or post a new mandate into a vault.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('ALL');
                setVaultFilter('ALL');
              }}
              className="rounded-xl border border-[#DCE3EE] px-4 py-2 text-xs font-bold text-[#061B36] dark:border-[#1E3557] dark:text-slate-200 cursor-pointer"
            >
              Reset Filters
            </button>
            <Link
              href="/recruiter/dashboard/post-job"
              className="rounded-xl bg-[#061B36] px-4 py-2 text-xs font-bold text-[#F0C27B] no-underline"
            >
              + Post New Job
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white">
                      {job.title}
                    </h2>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusBadge(
                        job.status,
                      )}`}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5B6479] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1 font-bold text-[#C8842D] dark:text-[#F0C27B]">
                      <HiBolt className="h-3.5 w-3.5" />
                      {job.vaultName}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <HiMapPin className="h-3.5 w-3.5" />
                      {job.location} ({job.country})
                    </span>
                    <span>{job.employmentType}</span>
                    <span>{job.experienceRange}</span>
                    <span className="font-semibold text-[#061B36] dark:text-white">
                      {job.compensation}
                    </span>
                  </div>

                  <p className="mt-2.5 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400 leading-relaxed max-w-3xl">
                    {job.description}
                  </p>

                  {job.skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-[#FAF8F5] border border-[#E9E5DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#334155] dark:bg-[#08172E] dark:border-[#1E3557] dark:text-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Metrics & Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 lg:border-l border-[#F0EBE1] dark:border-white/10 pt-3 lg:pt-0 lg:pl-5">
                  <div className="flex items-center gap-4 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#5B6479] dark:text-slate-400">
                      <HiEye className="h-4 w-4 text-[#C8842D] dark:text-[#F0C27B]" />
                      {job.viewsCount} views
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {job.status !== 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(job.id, job.title, 'ACTIVE')}
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300 cursor-pointer"
                      >
                        <HiPlayCircle className="h-3.5 w-3.5" />
                        <span>Publish</span>
                      </button>
                    )}

                    {job.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(job.id, job.title, 'PAUSED')}
                        className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300 cursor-pointer"
                      >
                        <HiPauseCircle className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </button>
                    )}

                    {job.status !== 'CLOSED' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(job.id, job.title, 'CLOSED')}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-1.5 text-xs font-bold text-[#5B6479] hover:text-[#061B36] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-300 cursor-pointer"
                      >
                        <HiXCircle className="h-3.5 w-3.5" />
                        <span>Close</span>
                      </button>
                    )}

                    {job.status === 'CLOSED' && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(job.id, job.title, 'ACTIVE')}
                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300 cursor-pointer"
                      >
                        <HiCheckCircle className="h-3.5 w-3.5" />
                        <span>Reopen</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDelete(job.id, job.title)}
                      aria-label={`Delete ${job.title}`}
                      className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-400 cursor-pointer"
                    >
                      <HiTrash className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-[11px] text-[#8C9AC0]">Posted {job.postedAt}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
