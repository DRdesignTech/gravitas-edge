'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  HiArrowRight,
  HiCheck,
  HiCheckCircle,
  HiGift,
  HiLockOpen,
  HiPlus,
  HiSparkles,
  HiSquare3Stack3D,
  HiXMark,
} from 'react-icons/hi2';
import { BundleOfferRecord, PricingGroup } from '@/lib/types';
import { useCurrency } from '@/components/currency/CurrencyProvider';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/lib/auth';
import { purchaseBundleOffer } from '@/lib/services';
import { VaultGlyph } from '@/components/cards';
import Eyebrow from '@/components/marketing/Eyebrow';
import {
  PRIMARY_PILL_ARROW_CLASS,
  PRIMARY_PILL_CTA_COMPACT_CLASS,
} from '@/components/marketing/SectionCta';
import { useToast } from '@/components/ui';
import {
  computeResolvedOffer,
  getUnitPriceForDuration,
  resolveBundleOffers,
  ResolvedBundleOffer,
} from '@/lib/offers';

type OfferTab = 'all' | 'fixed' | 'pick_n' | 'promo';

export default function BundleOffersSection({
  groups,
  offers,
  variant = 'full',
}: {
  groups: PricingGroup[];
  offers: BundleOfferRecord[];
  variant?: 'full' | 'compact';
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { currency: displayCurrency, formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState<OfferTab>('all');
  const [selectedPickOfferId, setSelectedPickOfferId] = useState<string>('');
  const [customVaultIds, setCustomVaultIds] = useState<string[]>([]);
  const [checkoutOffer, setCheckoutOffer] = useState<ResolvedBundleOffer | null>(null);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [startingCheckout, setStartingCheckout] = useState(false);

  const resolvedOffers = useMemo(
    () => resolveBundleOffers(offers, groups, displayCurrency),
    [offers, groups, displayCurrency],
  );

  const pickNOffers = useMemo(
    () => resolvedOffers.filter((o) => o.type === 'PICK_N_BUNDLE'),
    [resolvedOffers],
  );

  const activePickNOffer = useMemo(() => {
    if (pickNOffers.length === 0) return null;
    return pickNOffers.find((o) => o.id === selectedPickOfferId) ?? pickNOffers[0];
  }, [pickNOffers, selectedPickOfferId]);

  const activePickRule = useMemo(() => {
    const min = Math.max(2, activePickNOffer?.minVaults ?? 2);
    const max = activePickNOffer?.maxVaults ?? null;
    const eligibleSet = new Set(
      activePickNOffer?.vaultIds && activePickNOffer.vaultIds.length > 0
        ? activePickNOffer.vaultIds
        : [],
    );
    return { min, max, eligibleSet };
  }, [activePickNOffer]);

  // Keep selected vaults valid & synced whenever user switches between Pick Any N offers
  useEffect(() => {
    if (!activePickNOffer) {
      setCustomVaultIds([]);
      return;
    }
    const eligibleGroups = groups.filter((g) => activePickRule.eligibleSet.has(g.vault.id));
    setCustomVaultIds((prev) => {
      const valid = prev.filter((id) => activePickRule.eligibleSet.has(id));
      const trimmed = activePickRule.max !== null ? valid.slice(0, activePickRule.max) : valid;
      if (trimmed.length >= activePickRule.min) return trimmed;
      const fill = eligibleGroups
        .map((g) => g.vault.id)
        .filter((id) => !trimmed.includes(id))
        .slice(0, Math.max(0, activePickRule.min - trimmed.length));
      return [...trimmed, ...fill];
    });
  }, [groups, activePickNOffer, activePickRule]);

  const fixedAndPromoOffers = useMemo(() => {
    return resolvedOffers.filter((o) => {
      if (o.type === 'PICK_N_BUNDLE') return false;
      if (activeTab === 'fixed') return o.type === 'FIXED_BUNDLE';
      if (activeTab === 'promo') return o.type === 'PROMO_DISCOUNT';
      return true;
    });
  }, [resolvedOffers, activeTab]);

  const customComputed = useMemo(() => {
    if (!activePickNOffer || !groups || groups.length < 2) return null;
    return computeResolvedOffer(activePickNOffer, groups, customVaultIds, displayCurrency);
  }, [groups, activePickNOffer, customVaultIds, displayCurrency]);

  const maxSavingsPct = useMemo(
    () => resolvedOffers.reduce((max, o) => Math.max(max, o.savingsPercentage ?? 0), 0),
    [resolvedOffers],
  );

  const toggleCustomVault = (vaultId: string) => {
    setCustomVaultIds((prev) => {
      if (prev.includes(vaultId)) {
        return prev.filter((id) => id !== vaultId);
      }
      if (activePickRule.max !== null && prev.length >= activePickRule.max) {
        return prev;
      }
      return [...prev, vaultId];
    });
  };

  if (!groups || groups.length < 1) return null;

  if (resolvedOffers.length === 0) {
    if (variant === 'compact') return null;
    return (
      <div
        id="bundles"
        className="mb-10 sm:mb-12 rounded-3xl border border-[#E9E5DC] bg-white p-8 sm:p-10 text-center shadow-xs dark:border-[#1E3557] dark:bg-[#0D2038]"
      >
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D6952F]/15 text-[#D6952F]">
          <HiGift className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-lg sm:text-xl font-extrabold text-[#061B36] dark:text-white">
          No Active Bundle Offers Right Now
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm text-[#5B6479] dark:text-[#AEB9D6]">
          Bundle deals and Pick-Any-N vault packs published by our team will appear here
          automatically. You can subscribe to any individual vault plan anytime.
        </p>
        <Link
          href="/vaults"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#102849] transition dark:bg-[#D6952F] dark:text-[#061B36] no-underline"
        >
          <span>Browse Individual Plans</span>
          <HiArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const displayedCards =
    variant === 'compact' ? fixedAndPromoOffers.slice(0, 2) : fixedAndPromoOffers;

  const hasFixed = resolvedOffers.some((o) => o.type === 'FIXED_BUNDLE');
  const hasPickN = pickNOffers.length > 0;
  const hasPromo = resolvedOffers.some((o) => o.type === 'PROMO_DISCOUNT');

  const categoryTabs = [
    { id: 'all' as const, label: 'All Bundles & Offers', show: true },
    { id: 'fixed' as const, label: 'Fixed Vault Duos', show: hasFixed },
    { id: 'pick_n' as const, label: 'Pick Any N Vaults', show: hasPickN },
    { id: 'promo' as const, label: 'Promo Offers', show: hasPromo },
  ].filter((t) => t.show);

  const openCheckoutModal = (offer: ResolvedBundleOffer) => {
    if (!user) {
      window.location.href = '/register';
      return;
    }
    setAgreeTerms(false);
    setStartingCheckout(false);
    setCheckoutOffer(offer);
  };

  const handleConfirmCheckout = async () => {
    if (!checkoutOffer || !agreeTerms || startingCheckout) return;
    if (!user) {
      window.location.href = '/register';
      return;
    }
    setStartingCheckout(true);
    try {
      const started = await purchaseBundleOffer({
        offerId: checkoutOffer.id,
        selectedVaultIds: checkoutOffer.vaultItems.map((v) => v.vaultId),
        durationDays: checkoutOffer.durationDays,
        currency: checkoutOffer.currency,
      });
      setCheckoutOffer(null);
      router.push(
        `/checkout/${started.paymentId}?returnTo=${encodeURIComponent('/dashboard/vaults')}`,
      );
    } catch (err) {
      setStartingCheckout(false);
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div
      id="bundles"
      className={
        variant === 'compact'
          ? 'mt-6 sm:mt-8 pt-6 sm:pt-7 border-t border-line/60'
          : 'mb-10 sm:mb-12'
      }
    >
      {/* Mobile Promotional Summary Card (Homepage Compact View Only — links to /bundles) */}
      {variant === 'compact' && (
        <div className="md:hidden relative overflow-hidden rounded-2xl border border-[#D6952F]/40 bg-gradient-to-br from-[#061B36] via-[#0B2243] to-[#041226] p-5 text-white shadow-lg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#D6952F]/20 blur-2xl"
          />
          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C27B]/35 bg-[#D6952F]/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                <HiGift className="h-3.5 w-3.5" />
                <span>Multi-Vault Bundles &amp; Offers</span>
              </span>
              {maxSavingsPct > 0 && (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-300">
                  Save up to {maxSavingsPct}%
                </span>
              )}
            </div>

            <h3 className="mt-3 text-xl font-extrabold tracking-tight text-white leading-snug">
              Unlock Multiple Vaults Together &amp; Save More
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#C9D3EA]">
              Combine 2 or more Opportunity Vaults under one bundle price across{' '}
              {resolvedOffers.length} active {resolvedOffers.length === 1 ? 'offer' : 'offers'} —
              simultaneous access with zero auto-renewal lock-in.
            </p>

            <Link href="/bundles" className={`mt-4 w-full ${PRIMARY_PILL_CTA_COMPACT_CLASS}`}>
              <span>Explore Bundle Offers</span>
              <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
            </Link>
          </div>
        </div>
      )}

      <div className={variant === 'compact' ? 'hidden md:block' : ''}>
        {/* Section Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <Eyebrow align="left" className="mb-2.5">
              Multi-Vault Bundles &amp; Offers
            </Eyebrow>
            <h3 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
              Unlock Two or More Vaults Together &amp; Save
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#5B6479] dark:text-[#AEB9D6] max-w-2xl">
              Combine multiple Opportunity Vaults under one bundle price — every included vault
              unlocks simultaneously upon checkout.
            </p>
          </div>
        </div>

        {/* Category Filter Strip (Full View) */}
        {variant === 'full' && categoryTabs.length > 1 && (
          <div className="mt-4 flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {categoryTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as OfferTab)}
                  className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#061B36] text-white dark:bg-[#D6952F] dark:text-[#061B36]'
                      : 'border border-[#E9E5DC] bg-white text-[#5B6479] hover:border-[#D6952F]/60 hover:text-[#061B36] dark:border-[#1E3557] dark:bg-[#0D2038] dark:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Curated Duo & Promo Bundle Cards */}
        {activeTab !== 'pick_n' && displayedCards.length > 0 && (
          <div
            className={`mt-5 grid gap-4 sm:gap-5 ${
              displayedCards.length === 1
                ? 'grid-cols-1'
                : variant === 'compact'
                  ? 'grid-cols-1 lg:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {displayedCards.map((offer) => {
              const isDarkHighlight = offer.isFeatured;
              return (
                <div
                  key={offer.id}
                  className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl border p-4 sm:p-6 transition-all duration-300 hover:-translate-y-0.5 ${
                    isDarkHighlight
                      ? 'border-[#D6952F]/50 bg-gradient-to-br from-[#061B36] via-[#0B2344] to-[#0E2E58] text-white shadow-[0_20px_45px_-20px_rgba(6,27,54,0.6)]'
                      : 'border-[#E9E5DC] bg-white text-[#061B36] shadow-sm hover:border-[#D6952F]/60 dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-white'
                  }`}
                >
                  {/* Ambient gold glow */}
                  {isDarkHighlight && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#D6952F]/20 blur-2xl"
                    />
                  )}

                  <div className="relative z-10">
                    {/* Top Badges Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider ${
                          isDarkHighlight
                            ? 'bg-[#D6952F]/20 text-[#F0C27B] border border-[#D6952F]/35'
                            : 'bg-[#FFF8EB] text-[#9C6424] border border-[#D6952F]/30 dark:bg-[#D6952F]/15 dark:text-[#F0C27B]'
                        }`}
                      >
                        <HiSparkles className="h-3 w-3" />
                        {offer.badgeText || 'Bundle Offer'}
                      </span>

                      {offer.savings > 0 && (
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                            isDarkHighlight
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          Save {formatPrice(offer.savings, offer.currency)} (
                          {offer.savingsPercentage}%)
                        </span>
                      )}
                    </div>

                    {/* Title & Subtitle */}
                    <h4 className="mt-3 text-lg font-extrabold tracking-tight leading-snug">
                      {offer.title}
                    </h4>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        isDarkHighlight ? 'text-[#C9D3EA]' : 'text-[#5B6479] dark:text-[#AEB9D6]'
                      }`}
                    >
                      {offer.subtitle}
                    </p>

                    {/* Visual Included Vaults Breakdown */}
                    <div
                      className={`mt-4 rounded-2xl border p-3 ${
                        isDarkHighlight
                          ? 'border-white/10 bg-white/[0.06]'
                          : 'border-[#E9E5DC] bg-[#FAF8F5] dark:border-[#1E3557] dark:bg-[#08172E]'
                      }`}
                    >
                      <p
                        className={`mb-2 text-[10px] font-bold uppercase tracking-wider ${
                          isDarkHighlight ? 'text-[#F0C27B]' : 'text-[#7E889E] dark:text-slate-400'
                        }`}
                      >
                        {offer.vaultItems.length === 1
                          ? 'Included Vault (1 Vault)'
                          : `Includes ${offer.vaultItems.length} Vaults (Unlocked Together)`}
                      </p>
                      <div className="space-y-1.5">
                        {offer.vaultItems.map((vi, idx) => (
                          <div key={vi.vaultId}>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="flex items-center gap-2 min-w-0 font-semibold">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${
                                    isDarkHighlight
                                      ? 'bg-[#D6952F]/20 text-[#F0C27B]'
                                      : 'bg-white text-[#D6952F] border border-[#E9E5DC] dark:bg-[#0D2038] dark:border-[#1E3557]'
                                  }`}
                                >
                                  <VaultGlyph name={vi.vaultName} className="h-3.5 w-3.5" />
                                </span>
                                <span className="truncate">{vi.vaultName}</span>
                              </span>
                              <span
                                className={`shrink-0 font-bold ${
                                  isDarkHighlight
                                    ? 'text-slate-300'
                                    : 'text-[#5B6479] dark:text-slate-300'
                                }`}
                              >
                                {formatPrice(vi.unitPrice, vi.currency)}
                              </span>
                            </div>
                            {idx < offer.vaultItems.length - 1 && (
                              <div className="my-1 flex items-center gap-1.5 pl-2 text-[10px] font-bold text-[#D6952F]">
                                <HiPlus className="h-3 w-3" />
                                <span>Bundled with</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Footer Pricing & CTA */}
                  <div className="relative z-10 mt-4 pt-3 border-t border-current/10">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <span
                          className={`block text-[10.5px] font-semibold ${
                            isDarkHighlight
                              ? 'text-slate-300'
                              : 'text-[#7E889E] dark:text-slate-400'
                          }`}
                        >
                          Bundle Price ({offer.totalAccessDays} days access)
                        </span>
                        <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                          {offer.individualTotal > offer.finalPrice && (
                            <span
                              className={`text-sm font-bold line-through ${
                                isDarkHighlight ? 'text-slate-400' : 'text-[#8A95A5]'
                              }`}
                            >
                              {formatPrice(offer.individualTotal, offer.currency)}
                            </span>
                          )}
                          <span
                            className={`text-2xl font-extrabold leading-none ${
                              isDarkHighlight
                                ? 'text-[#F0C27B]'
                                : 'text-[#061B36] dark:text-[#F0C27B]'
                            }`}
                          >
                            {formatPrice(offer.finalPrice, offer.currency)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => openCheckoutModal(offer)}
                        className={`shrink-0 ${PRIMARY_PILL_CTA_COMPACT_CLASS} ${
                          isDarkHighlight ? 'border-[#F0C27B]/75' : ''
                        }`}
                      >
                        <HiLockOpen className="h-3.5 w-3.5 text-[#F0C27B] dark:text-[#061B36]" />
                        <span>Unlock Bundle</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Interactive "Pick Any N Vaults" Flow */}
        {(activeTab === 'all' || activeTab === 'pick_n') &&
          pickNOffers.length > 0 &&
          activePickNOffer && (
            <div className="mt-5 rounded-2xl sm:rounded-3xl border border-[#D6952F]/35 bg-gradient-to-br from-[#FFFDF8] via-[#FAF6EC] to-[#F5EFE0] p-4 sm:p-6 shadow-sm dark:border-[#D6952F]/30 dark:from-[#091D37] dark:via-[#0B2240] dark:to-[#07172B]">
              {/* Pick-N Offer Selector Pills (when multiple Pick Any N plans exist) */}
              {pickNOffers.length > 1 && (
                <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-[#E9E5DC]/80 pb-3.5 dark:border-white/10">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#7E889E] dark:text-slate-400 mr-1">
                    Choose Pick-N Plan:
                  </span>
                  {pickNOffers.map((po) => {
                    const isActivePick = activePickNOffer?.id === po.id;
                    const priceTag =
                      po.pricingMode === 'FIXED_PRICE'
                        ? formatPrice(po.finalPrice, po.currency)
                        : po.pricingMode === 'PERCENTAGE_DISCOUNT'
                          ? `${po.discountValue}% Off`
                          : `${formatPrice(po.discountValue ?? 0, po.currency)} Off`;
                    return (
                      <button
                        key={po.id}
                        type="button"
                        onClick={() => setSelectedPickOfferId(po.id)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          isActivePick
                            ? 'border-[#D6952F] bg-[#061B36] text-[#F0C27B] shadow-xs dark:bg-[#D6952F] dark:text-[#061B36]'
                            : 'border-[#E9E5DC] bg-white text-[#061B36] hover:border-[#D6952F]/60 dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-white'
                        }`}
                      >
                        <span>{po.title}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                            isActivePick
                              ? 'bg-[#D6952F]/25 text-[#F0C27B] dark:bg-[#061B36] dark:text-[#F0C27B]'
                              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {priceTag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
                {/* Left 8 cols: Step-by-Step Interactive Vault Picker */}
                <div className="min-w-0 lg:col-span-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#061B36] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B] dark:bg-[#D6952F] dark:text-[#061B36]">
                        <HiSquare3Stack3D className="h-3.5 w-3.5" />
                        Pick Any {activePickRule.min}
                        {activePickRule.max && activePickRule.max > activePickRule.min
                          ? `–${activePickRule.max}`
                          : activePickRule.max === null
                            ? '+'
                            : ''}{' '}
                        Vaults
                      </span>
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {activePickNOffer?.pricingMode === 'FIXED_PRICE' && customComputed
                          ? `Flat ${formatPrice(customComputed.finalPrice, customComputed.currency)}`
                          : activePickNOffer?.pricingMode === 'FIXED_DISCOUNT' && customComputed
                            ? `Save ${formatPrice(activePickNOffer.discountValue ?? 0, customComputed.currency)} instantly`
                            : `Save ${activePickNOffer?.discountValue ?? 15}% automatically`}
                      </span>
                    </div>

                    {/* Live Quota Pill + Clear Action */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          customVaultIds.length >= activePickRule.min
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        Selected: {customVaultIds.length}
                        {activePickRule.max
                          ? ` / ${activePickRule.max}`
                          : ` (min ${activePickRule.min})`}
                        {customVaultIds.length >= activePickRule.min ? ' ✓' : ''}
                      </span>
                      {customVaultIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCustomVaultIds([])}
                          className="text-[11px] font-semibold text-[#5B6479] hover:text-[#061B36] underline dark:text-slate-400 dark:hover:text-white cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  <h4 className="mt-2 text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white">
                    {activePickNOffer?.title || 'Select the vaults you want unlocked together'}
                  </h4>
                  {activePickNOffer?.subtitle && (
                    <p className="mt-0.5 text-xs text-[#5B6479] dark:text-[#AEB9D6]">
                      {activePickNOffer.subtitle}
                    </p>
                  )}

                  {/* Selection Progress Meter */}
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E9E5DC] dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        customVaultIds.length >= activePickRule.min
                          ? 'bg-emerald-500'
                          : 'bg-[#D6952F]'
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (customVaultIds.length / (activePickRule.max ?? activePickRule.min)) *
                              100,
                          ),
                        )}%`,
                      }}
                    />
                  </div>

                  {/* Eligible Vaults Grid */}
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {groups
                      .filter((g) => activePickRule.eligibleSet.has(g.vault.id))
                      .map((g) => {
                        const checked = customVaultIds.includes(g.vault.id);
                        const maxReached =
                          activePickRule.max !== null &&
                          customVaultIds.length >= activePickRule.max &&
                          !checked;
                        const { price, currency } = getUnitPriceForDuration(
                          g,
                          activePickNOffer.durationDays,
                          activePickNOffer.currency,
                        );
                        return (
                          <button
                            key={g.vault.id}
                            type="button"
                            disabled={maxReached}
                            onClick={() => toggleCustomVault(g.vault.id)}
                            title={
                              maxReached
                                ? `Maximum ${activePickRule.max} vaults allowed for this offer — uncheck one to swap`
                                : undefined
                            }
                            className={`flex min-w-0 items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition ${
                              checked
                                ? 'border-[#D6952F] bg-[#061B36] text-white shadow-sm cursor-pointer'
                                : maxReached
                                  ? 'border-[#E9E5DC] bg-white/50 text-[#8A95A5] opacity-55 cursor-not-allowed dark:border-[#1E3557] dark:bg-[#0C1E38]/50'
                                  : 'border-[#E9E5DC] bg-white text-[#061B36] hover:border-[#D6952F]/60 cursor-pointer dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-white'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                  checked
                                    ? 'border-[#D6952F] bg-[#D6952F] text-[#061B36]'
                                    : 'border-[#D1C9BA] dark:border-slate-600'
                                }`}
                              >
                                {checked && <HiCheck className="h-3.5 w-3.5" />}
                              </span>
                              <span className="truncate text-xs font-bold">
                                {g.vault.name.replace(/\s*Vault$/i, '')}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 text-[11px] font-bold ${
                                checked ? 'text-[#F0C27B]' : 'text-[#5B6479] dark:text-slate-400'
                              }`}
                            >
                              {formatPrice(price, currency)}
                            </span>
                          </button>
                        );
                      })}
                  </div>

                  {activePickRule.max !== null && customVaultIds.length >= activePickRule.max && (
                    <p className="mt-2 text-[11px] font-medium text-[#5B6479] dark:text-[#AEB9D6]">
                      {activePickRule.max} of {activePickRule.max} vaults selected. Uncheck any
                      selected vault above if you want to swap it.
                    </p>
                  )}
                </div>

                {/* Right 4 cols: Live Combo Summary & Action */}
                <div className="min-w-0 lg:col-span-4 rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-xs dark:border-[#1E3557] dark:bg-[#0C1E38]">
                  {customVaultIds.length >= activePickRule.min && customComputed ? (
                    <>
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#7E889E] dark:text-slate-400 mb-2">
                        Your Pick-Any-{activePickRule.min} Summary
                      </p>
                      <div className="mb-3 flex flex-wrap gap-1">
                        {customComputed.vaultItems.map((vi) => (
                          <span
                            key={vi.vaultId}
                            className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] border border-[#E9E5DC] px-2 py-0.5 text-[10.5px] font-semibold text-[#061B36] dark:bg-white/10 dark:border-white/10 dark:text-white"
                          >
                            <HiCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            {vi.vaultName.replace(/\s*Vault$/i, '')}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#5B6479] dark:text-slate-300">
                          {customVaultIds.length} Vaults Individual Sum
                        </span>
                        <span className="font-bold text-[#8A95A5] line-through">
                          {formatPrice(customComputed.individualTotal, customComputed.currency)}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between">
                        <span className="text-xs font-bold text-[#061B36] dark:text-white">
                          Your Bundle Price
                        </span>
                        <span className="text-2xl font-extrabold text-[#061B36] dark:text-[#F0C27B]">
                          {formatPrice(customComputed.finalPrice, customComputed.currency)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                          Total Savings
                        </span>
                        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-extrabold text-emerald-700 dark:text-emerald-400">
                          -{formatPrice(customComputed.savings, customComputed.currency)} (
                          {customComputed.savingsPercentage}%)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCheckoutModal(customComputed)}
                        className={`mt-4 w-full ${PRIMARY_PILL_CTA_COMPACT_CLASS}`}
                      >
                        <span>Unlock {customVaultIds.length} Selected Vaults</span>
                        <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
                      </button>
                    </>
                  ) : (
                    <div className="py-4 text-center">
                      <p className="text-xs font-bold text-[#061B36] dark:text-white">
                        Select {Math.max(1, activePickRule.min - customVaultIds.length)} more vault
                        {activePickRule.min - customVaultIds.length === 1 ? '' : 's'}
                      </p>
                      <p className="mt-1 text-[11px] text-[#5B6479] dark:text-slate-400">
                        Pick at least {activePickRule.min} vaults on the left to unlock this bundle
                        deal.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {variant === 'compact' && (
                <div className="mt-4 flex justify-end border-t border-[#E9E5DC]/70 pt-3 dark:border-white/10">
                  <Link
                    href="/bundles"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9C6424] hover:underline dark:text-[#F0C27B]"
                  >
                    <span>Compare all bundles &amp; pricing plans</span>
                    <HiArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}
      </div>

      {/* Bundle Checkout Preview Modal (portaled to document.body so ancestor transforms never trap fixed positioning) */}
      {checkoutOffer &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#041122]/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Bundle Checkout Summary"
            onClick={(e) => {
              if (e.target === e.currentTarget && !startingCheckout) {
                setCheckoutOffer(null);
              }
            }}
          >
            <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#D6952F]/40 bg-white text-[#061B36] shadow-2xl dark:bg-[#0B1E38] dark:text-white">
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#E9E5DC] bg-[#061B36] px-5 py-4 text-white dark:border-[#1E3557]">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                    <HiGift className="h-3.5 w-3.5" />
                    Multi-Vault Bundle Summary
                  </span>
                  <h4 className="mt-0.5 text-lg font-extrabold">{checkoutOffer.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutOffer(null)}
                  aria-label="Close"
                  className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <HiXMark className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Vaults that will unlock */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#7E889E] dark:text-slate-400">
                    Vaults Unlocked Simultaneously ({checkoutOffer.vaultItems.length})
                  </p>
                  <div className="mt-2 space-y-2">
                    {checkoutOffer.vaultItems.map((vi) => (
                      <div
                        key={vi.vaultId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs dark:border-[#1E3557] dark:bg-[#08172E]"
                      >
                        <span className="flex items-center gap-2 font-bold">
                          <HiCheckCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <span>{vi.vaultName}</span>
                        </span>
                        <span className="text-[#5B6479] dark:text-slate-400">
                          {formatPrice(vi.unitPrice, vi.currency)} value
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Price Calculation */}
                <div className="rounded-2xl border border-[#E9E5DC] bg-[#FAF8F5] p-3.5 text-xs space-y-1.5 dark:border-[#1E3557] dark:bg-[#08172E]">
                  <div className="flex justify-between">
                    <span className="text-[#5B6479] dark:text-slate-400">Access Duration</span>
                    <span className="font-bold">
                      {checkoutOffer.durationDays} days
                      {checkoutOffer.bonusDays > 0
                        ? ` + ${checkoutOffer.bonusDays} bonus days`
                        : ''}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6479] dark:text-slate-400">
                      Combined Regular Price
                    </span>
                    <span className="line-through text-[#8A95A5]">
                      {formatPrice(checkoutOffer.individualTotal, checkoutOffer.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Bundle Discount
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      -{formatPrice(checkoutOffer.savings, checkoutOffer.currency)} (
                      {checkoutOffer.savingsPercentage}%)
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E9E5DC] pt-2 text-sm dark:border-[#1E3557]">
                    <span className="font-extrabold">Total Payable</span>
                    <span className="text-lg font-extrabold text-[#D6952F] dark:text-[#F0C27B]">
                      {formatPrice(checkoutOffer.finalPrice, checkoutOffer.currency)}
                    </span>
                  </div>
                </div>

                {/* Terms Checkbox */}
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E9E5DC] p-3 text-xs text-[#5B6479] dark:border-[#1E3557] dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#D6952F]"
                  />
                  <span>
                    I understand this one-time bundle unlocks all {checkoutOffer.vaultItems.length}{' '}
                    selected vaults for {checkoutOffer.totalAccessDays} days with no auto-renewal
                    lock-in.
                  </span>
                </label>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                  <button
                    type="button"
                    disabled={startingCheckout}
                    onClick={() => setCheckoutOffer(null)}
                    className="rounded-xl border border-[#E9E5DC] px-4 py-2.5 text-xs font-bold text-[#5B6479] hover:bg-slate-50 dark:border-[#1E3557] dark:text-slate-300 dark:hover:bg-white/5 cursor-pointer disabled:opacity-50"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={!agreeTerms || startingCheckout}
                    onClick={handleConfirmCheckout}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#B37E28] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <HiLockOpen className="h-4 w-4" />
                    <span>
                      {startingCheckout
                        ? 'Connecting to Checkout...'
                        : 'Proceed to Bundle Checkout →'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
