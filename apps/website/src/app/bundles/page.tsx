'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { fetchPublicOffers, fetchPublicPricing } from '@/lib/services';
import { BundleOfferRecord, PricingGroup } from '@/lib/types';
import { ErrorState, Skeleton } from '@/components/ui';
import { getErrorMessage } from '@/lib/errors';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import BundleOffersSection from '@/components/offers/BundleOffersSection';
import { HiGift, HiLockOpen, HiSparkles } from 'react-icons/hi2';

export default function BundlesPage() {
  const [groups, setGroups] = useState<PricingGroup[]>([]);
  const [offers, setOffers] = useState<BundleOfferRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([fetchPublicPricing(), fetchPublicOffers()])
      .then(([pricingRes, offersRes]) => {
        setGroups(Array.isArray(pricingRes) ? pricingRes : []);
        setOffers(Array.isArray(offersRes) ? offersRes : []);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 dark:bg-[#07172B] dark:text-slate-100">
      {/* SECTION 1 — HERO BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061B36] via-[#092244] to-[#0A2645] pb-14 pt-12 text-white isolate sm:pb-18 sm:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#15803D]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#D6952F]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04] bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:16px_16px]"
        />

        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs */}
          <div className="mb-4 flex items-center gap-1.5 text-xs text-[#AEB9D6]">
            <Link href="/" className="text-[#F0C27B] hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-white/80">Bundle Offers</span>
          </div>

          <ScrollReveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F0C27B]/40 bg-[#D6952F]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F0C27B]">
              <HiGift className="h-3.5 w-3.5" />
              <span>Multi-Vault Bundles &amp; Special Offers</span>
            </span>

            <h1 className="mt-4 font-sans text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl leading-[1.12]">
              Bundle Opportunity Vaults.{' '}
              <span className="text-[#F0C27B]">Unlock More, Pay Less.</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#C9D3EA] max-w-2xl">
              Choose a curated Duo Bundle or pick any 2+ Opportunity Vaults in our interactive
              Pick-Any-N Builder. Every vault included in your bundle unlocks simultaneously under one
              unified checkout.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#DCE5F5]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5">
                <HiLockOpen className="h-3.5 w-3.5 text-[#F0C27B]" />
                Simultaneous Multi-Vault Unlock
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5">
                <HiSparkles className="h-3.5 w-3.5 text-[#F0C27B]" />
                Curated Duos &amp; Pick-Any-N Combos
              </span>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 2 — BUNDLE OFFERS & PICK-ANY-N BUILDER */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-72 rounded-3xl" />
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : groups.length < 2 ? (
            <div className="rounded-3xl border border-[#E9E5DC] bg-white p-10 text-center dark:border-[#1E3557] dark:bg-[#0D2038]">
              <p className="text-sm text-[#5B6479] dark:text-slate-300">
                Bundle offers will appear once at least two Opportunity Vaults are active.
              </p>
              <Link
                href="/vaults"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] px-5 py-2.5 text-xs font-bold text-white dark:bg-[#D6952F] dark:text-[#061B36]"
              >
                Browse Individual Plans →
              </Link>
            </div>
          ) : (
            <BundleOffersSection groups={groups} offers={offers} variant="full" />
          )}

          {/* SECTION 3 — WHY BUNDLE ADVANTAGES & NAVIGATION */}
          <ScrollReveal delay={80}>
            <div className="mt-10 rounded-3xl border border-[#E9E5DC] bg-gradient-to-br from-[#061B36] to-[#0A2645] p-6 sm:p-10 text-white shadow-xl dark:border-[#1E3557]">
              <div className="grid gap-6 lg:grid-cols-2 items-center">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#F0C27B]/40 bg-[#D6952F]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#F0C27B]">
                    Multi-Region Advantage
                  </span>
                  <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Domestic + International Markets, One Seamless Checkout
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#C9D3EA]">
                    Combine regional, remote, UAE &amp; Global, or Executive search vaults into one
                    discounted package with direct hiring contact pathways unlocked across all
                    selected vaults.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Link
                      href="/vaults"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition no-underline"
                    >
                      View Single-Vault Plans →
                    </Link>
                    <Link
                      href="/opportunities?freePreview=true"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#D6952F] px-4 py-2.5 text-xs font-bold text-[#061B36] hover:brightness-105 transition no-underline"
                    >
                      Explore Free Preview →
                    </Link>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6 backdrop-blur-md">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <span className="text-[#F0C27B]">✦</span>
                    How Bundle Unlocking Works
                  </h3>
                  <ul className="mt-4 space-y-3 text-xs sm:text-sm text-[#C9D3EA]">
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#F0C27B] font-bold">✓</span>
                      <span>All vaults included in your chosen bundle unlock immediately after payment confirmation</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#F0C27B] font-bold">✓</span>
                      <span>Unredacted decision-maker contacts and direct pathways enabled across every bundled vault</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-[#F0C27B] font-bold">✓</span>
                      <span>Instant automatic bundle savings compared to purchasing each vault separately</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
