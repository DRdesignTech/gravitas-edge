'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import {
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiBolt,
  HiCalendar,
  HiCheck,
  HiCheckCircle,
  HiClock,
  HiCreditCard,
  HiGift,
  HiLockClosed,
  HiLockOpen,
  HiQuestionMarkCircle,
  HiReceiptPercent,
  HiShieldCheck,
  HiSparkles,
  HiTag,
} from 'react-icons/hi2';
import { useAuth } from '@/lib/auth';
import { fetchMySubscriptions, fetchRvaAccess } from '@/lib/services';
import { RvaAccessInfo, RvaSubscriptionSummary, Subscription } from '@/lib/types';
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
  StatusBadge,
} from '@/components/ui';
import { formatDate } from '@/lib/format';
import { useCurrency } from '@/components/currency/CurrencyProvider';
import { getErrorMessage } from '@/lib/errors';
import RvaSubscriptionCard from '../RvaSubscriptionCard';

function daysRemaining(endDate?: string | null): number {
  if (!endDate) return 0;
  const end = new Date(endDate).getTime();
  const now = Date.now();
  return Math.max(0, Math.ceil((end - now) / 86400000));
}

function isSubscriptionActive(s: Subscription): boolean {
  const status = (s.effectiveStatus || s.status || '').toLowerCase();
  if (status === 'cancelled' || status === 'expired' || status === 'terminated') {
    return false;
  }
  if (s.endDate) {
    return new Date(s.endDate).getTime() > Date.now();
  }
  return status === 'active';
}

export default function SubscriptionsPage() {
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [rvaAccess, setRvaAccess] = useState<RvaAccessInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subTab, setSubTab] = useState<'active' | 'history'>('active');

  const loadData = useCallback(() => {
    setLoading(true);
    setError('');
    Promise.all([fetchMySubscriptions(), fetchRvaAccess()])
      .then(([subs, rva]) => {
        setSubscriptions(Array.isArray(subs) ? subs : []);
        setRvaAccess(rva ?? null);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Separate active vs past subscriptions
  const activeSubs = subscriptions.filter(isSubscriptionActive);
  const pastSubs = subscriptions.filter((s) => !isSubscriptionActive(s));
  const rvaSub: RvaSubscriptionSummary | null = rvaAccess?.subscription ?? null;
  const hasRvaSub = rvaAccess?.hasAccess === true && rvaSub !== null;

  // Aggregate stats
  const totalActivePlans = activeSubs.length + (hasRvaSub ? 1 : 0);
  const totalUnlockedVaults = Array.from(
    new Set(
      activeSubs.flatMap((s) => (s.vaultAccess || []).map((va) => va.vaultName || va.vaultId)),
    ),
  );

  return (
    <div className="space-y-5">
      {/* ─────────────────────────────────────────────────────────────
          EXECUTIVE SUBSCRIPTIONS HEADER BANNER (ALIGNED WITH DASHBOARD)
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
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#9C6424] dark:text-[#F0C27B]">
                Vault Access &amp; Entitlements
              </span>
              {user?.email && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-xs font-medium text-[#5B6479] dark:text-slate-300">
                    {user.email}
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-1 font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
              My Subscriptions
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#334155] dark:text-slate-300 max-w-2xl">
              Manage your active Opportunity Vault access plans, unmasked contact quotas, and subscription term renewals.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/vaults"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#C08124] px-4 py-2.5 text-xs font-bold text-white shadow-2xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] no-underline"
            >
              <span>Explore Vault Plans</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white px-4 py-2.5 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
            >
              <span>Dashboard</span>
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : (
        <>
          {/* ─────────────────────────────────────────────────────────────
              METRICS SUMMARY ROW
              ───────────────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                  <HiCreditCard className="h-4 w-4 text-[#D6952F]" />
                  Active Plans
                </span>
                <span className="rounded-full bg-[#061B36]/5 px-2 py-0.5 text-[10px] font-bold text-[#061B36] dark:bg-white/10 dark:text-white">
                  {totalActivePlans > 0 ? 'Live' : 'None'}
                </span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#061B36] dark:text-white">
                {totalActivePlans}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                {totalActivePlans > 0 ? 'Full role access active' : 'No active subscriptions'}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                  <HiLockOpen className="h-4 w-4 text-[#D6952F]" />
                  Unlocked Vaults
                </span>
                <Link
                  href="/dashboard/vaults"
                  className="text-[10px] font-bold text-[#D6952F] hover:underline no-underline"
                >
                  View all →
                </Link>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-[#D6952F] dark:text-[#F0C27B]">
                {totalUnlockedVaults.length}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                {totalUnlockedVaults.length > 0
                  ? `${totalUnlockedVaults.length} global & regional vaults unlocked`
                  : 'Locked to previews'}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                  <HiBolt className="h-4 w-4 text-[#D6952F]" />
                  Direct Contact
                </span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    totalActivePlans > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'
                  }`}
                />
              </div>
              <p className="mt-2 text-base font-extrabold text-[#061B36] dark:text-white">
                {totalActivePlans > 0 ? 'Unmasked & Live' : 'Masked (Preview)'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                {totalActivePlans > 0 ? 'Direct phone & email enabled' : 'Subscribe to unmask'}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-400">
                  <HiShieldCheck className="h-4 w-4 text-emerald-600" />
                  Access Guarantee
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  Verified
                </span>
              </div>
              <p className="mt-2 text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                Confidential
              </p>
              <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                100% Retained CXO Searches
              </p>
            </div>
          </div>

          {/* ─────────────────────────────────────────────────────────────
              MAIN 2-COLUMN LAYOUT: SUBSCRIPTIONS FEED (8 cols) & DETAILS (4 cols)
              ───────────────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT / MAIN COLUMN (8 cols): Active & Past Subscriptions */}
            <div className="col-span-12 lg:col-span-8 space-y-5">
              {/* Interactive Tab Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9E5DC] bg-white px-4 py-3 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubTab('active')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      subTab === 'active'
                        ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                        : 'text-[#5B6479] hover:text-[#061B36] dark:text-slate-300'
                    }`}
                  >
                    <span>Active Plans ({totalActivePlans})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubTab('history')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      subTab === 'history'
                        ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                        : 'text-[#5B6479] hover:text-[#061B36] dark:text-slate-300'
                    }`}
                  >
                    <span>History ({pastSubs.length})</span>
                  </button>
                </div>

                {totalActivePlans > 0 && (
                  <Link
                    href="/opportunities"
                    className="text-xs font-bold text-[#D6952F] hover:underline no-underline"
                  >
                    View Unlocked Jobs →
                  </Link>
                )}
              </div>

              {/* Active Subscriptions Tab */}
              {subTab === 'active' && (
                <div className="space-y-4">
                  {/* Empty State if no active plans */}
                  {totalActivePlans === 0 && (
                    <div className="rounded-2xl border border-[#E9E5DC] bg-white p-8 text-center shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
                      <div className="h-14 w-14 rounded-2xl bg-[#FAF8F5] border border-[#E9E5DC] flex items-center justify-center text-[#D6952F] mx-auto mb-4 dark:bg-[#081B33] dark:border-[#1E3557]">
                        <HiLockClosed className="h-7 w-7" />
                      </div>

                      <h3 className="font-sans text-lg sm:text-xl font-extrabold text-[#061B36] dark:text-white">
                        No Active Opportunity Vault Subscription
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                        You are currently browsing masked previews. Subscribe to an Opportunity Vault matching your
                        experience level to reveal direct hiring manager phone numbers and application channels.
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                        <Link href="/vaults">
                          <Button className="bg-[#D6952F] hover:bg-[#C8842D] text-[#061B36] font-bold text-xs px-5 py-2.5">
                            View Available Vault Plans →
                          </Button>
                        </Link>
                        <Link href="/opportunities">
                          <Button variant="outline" size="sm" className="text-xs">
                            Browse Vault Jobs
                          </Button>
                        </Link>
                      </div>
                    </div>
                  )}

                  {/* Active Subscription Membership Pass Cards */}
                  {activeSubs.map((s) => {
                    const remaining = daysRemaining(s.endDate);
                    const plan = s.plan;
                    const totalMs =
                      s.startDate && s.endDate
                        ? Math.max(
                            1,
                            new Date(s.endDate).getTime() - new Date(s.startDate).getTime(),
                          )
                        : 1;
                    const elapsedMs = s.startDate
                      ? Math.max(0, Date.now() - new Date(s.startDate).getTime())
                      : 0;
                    const pctRemaining = Math.min(
                      100,
                      Math.max(4, Math.round(100 - (elapsedMs / totalMs) * 100)),
                    );

                    return (
                      <article
                        key={s.id}
                        className="overflow-hidden rounded-2xl border border-[#D6952F]/40 bg-white shadow-sm dark:border-[#D6952F]/35 dark:bg-[#0E2340]"
                      >
                        {/* Dark Navy Membership Pass Header */}
                        <div className="bg-gradient-to-r from-[#061B36] via-[#0B2345] to-[#081A33] px-5 py-4 text-white">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F0C27B]">
                                  Opportunity Vault Membership
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                  <HiCheckCircle className="h-3.5 w-3.5" />
                                  Active Plan
                                </span>
                              </div>
                              <h3 className="mt-1 font-sans text-lg sm:text-xl font-extrabold text-white">
                                {plan?.name || 'Executive Opportunity Vault Plan'}
                              </h3>
                              {plan?.description && (
                                <p className="mt-0.5 text-xs text-slate-300 max-w-xl">
                                  {plan.description}
                                </p>
                              )}
                            </div>

                            <div className="shrink-0">
                              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#F0C27B]/40 bg-white/10 px-3 py-1.5 text-xs font-bold text-[#F0C27B]">
                                <HiClock className="h-4 w-4" />
                                <span>{remaining} Days Left</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="p-5">
                          {/* Term Progress Bar */}
                          <div>
                            <div className="flex items-center justify-between text-[11px] font-semibold text-[#5B6479] dark:text-slate-400">
                              <span>
                                Term: <strong className="text-[#061B36] dark:text-white">{formatDate(s.startDate)}</strong> →{' '}
                                <strong className="text-[#061B36] dark:text-white">{formatDate(s.endDate)}</strong>
                              </span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                {pctRemaining}% remaining
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-[#D6952F] to-emerald-500"
                                style={{ width: `${pctRemaining}%` }}
                              />
                            </div>
                          </div>

                          {/* Billing Summary */}
                          {plan?.price !== undefined && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs dark:border-[#1E3557] dark:bg-[#08172E]">
                              <span className="inline-flex items-center gap-1.5 text-[#5B6479] dark:text-slate-300">
                                <HiCreditCard className="h-4 w-4 text-[#8C9AC0]" />
                                Plan Billing
                              </span>
                              <div className="flex items-center gap-2">
                                {plan.regularPrice && (plan.discountPercentage ?? 0) > 0 && (
                                  <span className="line-through text-slate-400">
                                    {formatPrice(plan.regularPrice, plan.currency || 'INR')}
                                  </span>
                                )}
                                <strong className="text-[#061B36] dark:text-white">
                                  {formatPrice(plan.price, plan.currency || 'INR')}
                                </strong>
                                <span className="text-[#8C9AC0]">/ {plan.durationDays} days</span>
                                {(plan.discountPercentage ?? 0) > 0 && (
                                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                    {plan.discountPercentage}% OFF
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Interactive Unlocked Vault Chips */}
                          {s.vaultAccess && s.vaultAccess.length > 0 && (
                            <div className="mt-4">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0] mb-2">
                                Unlocked Vaults (Click to Browse Jobs)
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {s.vaultAccess.map((va) => (
                                  <Link
                                    key={va.vaultId}
                                    href={`/opportunities?vaultId=${encodeURIComponent(va.vaultId)}`}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF8F5] border border-[#E9E5DC] px-3 py-1.5 text-xs font-semibold text-[#061B36] transition hover:border-[#D6952F] hover:text-[#B37517] dark:bg-[#081B33] dark:border-[#1E3557] dark:text-white no-underline"
                                  >
                                    <HiLockOpen className="h-3.5 w-3.5 text-[#D6952F]" />
                                    <span>{va.vaultName || 'Vault'}</span>
                                    <HiArrowRight className="h-3 w-3 text-[#8C9AC0]" />
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Card Actions */}
                          <div className="mt-5 pt-3 border-t border-[#F0EBE1] dark:border-[#1E3557] flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[11px] text-[#8C9AC0]">
                              Direct contact unmasking is enabled across all included roles.
                            </span>
                            <div className="flex items-center gap-2">
                              <Link
                                href={
                                  s.vaultAccess?.[0]?.vaultId
                                    ? `/opportunities?vaultId=${encodeURIComponent(s.vaultAccess[0].vaultId)}`
                                    : '/opportunities'
                                }
                              >
                                <Button size="sm" className="bg-[#061B36] hover:bg-[#132B4F] text-white text-xs font-semibold">
                                  Open Vault Jobs
                                </Button>
                              </Link>
                              <Link href="/vaults">
                                <Button size="sm" variant="outline" className="text-xs font-semibold">
                                  Extend / Upgrade
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}

                  {/* Active RVA Subscription */}
                  {hasRvaSub && rvaSub && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#8C9AC0]">
                        Recruitment Vendor Entitlement
                      </p>
                      <RvaSubscriptionCard sub={rvaSub} />
                    </div>
                  )}
                </div>
              )}

              {/* History Tab */}
              {subTab === 'history' && (
                <div className="space-y-3">
                  {pastSubs.length === 0 ? (
                    <div className="rounded-2xl border border-[#E9E5DC] bg-white p-8 text-center text-xs text-[#5B6479] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-slate-400">
                      No past or expired subscriptions found.
                    </div>
                  ) : (
                    pastSubs.map((s) => {
                      const status = s.effectiveStatus || s.status;
                      const plan = s.plan;
                      return (
                        <div
                          key={s.id}
                          className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white">
                                  {plan?.name || 'Vault Subscription'}
                                </h4>
                                <Badge variant={status === 'expired' ? 'warning' : 'neutral'}>
                                  {status}
                                </Badge>
                              </div>
                              <p className="text-[11px] text-[#8C9AC0] mt-0.5">
                                Term: {formatDate(s.startDate)} → {formatDate(s.endDate)}
                                {s.cancelledAt ? ` · Cancelled ${formatDate(s.cancelledAt)}` : ''}
                              </p>
                            </div>

                            <Link href="/vaults">
                              <Button size="sm" variant="outline" className="text-xs self-start sm:self-auto">
                                Reactivate Plan
                              </Button>
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (4 cols): Privileges & Support */}
            <div className="col-span-12 lg:col-span-4 space-y-6 lg:sticky lg:top-20 self-start">
              {/* Vault Privileges Card */}
              <div className="rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-br from-[#070C1B] to-[#122244] p-6 text-white shadow-md relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B] bg-white/10 px-2.5 py-1 rounded-full">
                    <HiSparkles className="h-3.5 w-3.5 text-[#F0C27B] shrink-0" />
                    <span>Vault Privileges</span>
                  </span>
                </div>

                <h3 className="font-sans text-lg font-extrabold text-white leading-snug">
                  What Your Subscription Unlocks
                </h3>
                <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                  Gravitas Edge Opportunity Vaults provide executive candidates with direct, unfiltered hiring board access.
                </p>

                <ul className="mt-4 space-y-3 text-xs text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <HiCheck className="h-4 w-4 text-[#F0C27B] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Unmasked Contact Details:</strong> Instant phone numbers &amp; direct emails for hiring managers.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <HiCheck className="h-4 w-4 text-[#F0C27B] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Skip Screening Layers:</strong> Connect straight with corporate hiring committees without recruiter gatekeeping.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <HiCheck className="h-4 w-4 text-[#F0C27B] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Pre-Market Exclusivity:</strong> Executive roles available 10–14 days prior to public disclosure.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <HiCheck className="h-4 w-4 text-[#F0C27B] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-white">Search Radar Visibility:</strong> High-priority placement in executive search partner searches.
                    </span>
                  </li>
                </ul>

                <Link href="/vaults" className="mt-5 block">
                  <Button
                    size="sm"
                    className="w-full bg-[#D6952F] hover:bg-[#C8842D] text-[#061B36] font-bold text-xs inline-flex items-center justify-center gap-1.5"
                  >
                    <span>Browse All Vault Plans</span>
                    <HiArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>

              {/* Billing, Invoicing & Desk Support */}
              <div className="rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]">
                <div className="flex items-center gap-2 mb-2">
                  <HiQuestionMarkCircle className="h-4 w-4 text-[#D6952F]" />
                  <h4 className="text-xs font-bold text-[#061B36] dark:text-white uppercase tracking-wider">
                    Billing &amp; Tax Invoices
                  </h4>
                </div>

                <p className="text-xs text-[#5B6479] dark:text-slate-400 leading-relaxed">
                  Need a corporate tax invoice or have inquiries regarding payment renewals? Our relations desk is ready to assist.
                </p>

                <div className="mt-3.5 pt-3 border-t border-[#F0EBE1] dark:border-[#1E3557] space-y-2">
                  <Link
                    href="/contact"
                    className="flex items-center justify-between p-2 rounded-xl text-xs font-semibold text-[#061B36] hover:bg-[#FAF8F5] transition dark:text-white dark:hover:bg-[#152943]"
                  >
                    <span>Contact Candidate Desk</span>
                    <HiArrowRight className="h-3.5 w-3.5 text-[#8C9AC0]" />
                  </Link>

                  <Link
                    href="/faq?category=subscription-and-payment"
                    className="flex items-center justify-between p-2 rounded-xl text-xs font-semibold text-[#061B36] hover:bg-[#FAF8F5] transition dark:text-white dark:hover:bg-[#152943]"
                  >
                    <span>Subscription FAQs</span>
                    <HiArrowRight className="h-3.5 w-3.5 text-[#8C9AC0]" />
                  </Link>

                  <Link
                    href="/refer-and-earn"
                    className="flex items-center justify-between p-2 rounded-xl text-xs font-semibold text-[#061B36] hover:bg-[#FAF8F5] transition dark:text-white dark:hover:bg-[#152943]"
                  >
                    <span className="flex items-center gap-1.5">
                      <HiGift className="h-3.5 w-3.5 text-[#D6952F]" />
                      <span>Referral Wallet &amp; Partner Rewards</span>
                    </span>
                    <HiArrowRight className="h-3.5 w-3.5 text-[#8C9AC0]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
