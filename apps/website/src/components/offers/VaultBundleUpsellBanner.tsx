'use client';

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  HiArrowRight,
  HiCheckCircle,
  HiGift,
  HiLockOpen,
  HiSparkles,
  HiXMark,
} from 'react-icons/hi2';
import { BundleOfferRecord, PricingGroup } from '@/lib/types';
import { useCurrency } from '@/components/currency/CurrencyProvider';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/lib/auth';
import { fetchPublicOffers, purchaseBundleOffer } from '@/lib/services';
import { useToast } from '@/components/ui';
import { resolveBundleOffers, ResolvedBundleOffer } from '@/lib/offers';

export default function VaultBundleUpsellBanner({
  vaultId,
  pricing,
  offers: offersProp,
}: {
  vaultId: string;
  pricing: PricingGroup[];
  offers?: BundleOfferRecord[];
}) {
  const router = useRouter();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { currency: displayCurrency, formatPrice } = useCurrency();
  const [loadedOffers, setLoadedOffers] = useState<BundleOfferRecord[]>([]);
  const [previewOffer, setPreviewOffer] = useState<ResolvedBundleOffer | null>(null);
  const [startingCheckout, setStartingCheckout] = useState(false);

  useEffect(() => {
    if (offersProp) return;
    fetchPublicOffers()
      .then((res) => setLoadedOffers(Array.isArray(res) ? res : []))
      .catch(() => setLoadedOffers([]));
  }, [offersProp]);

  const effectiveOffers = offersProp ?? loadedOffers;

  const matchingOffers = useMemo(() => {
    const all = resolveBundleOffers(effectiveOffers, pricing, displayCurrency);
    return all.filter(
      (o) =>
        o.type !== 'PICK_N_BUNDLE' &&
        o.vaultItems.some((vi) => vi.vaultId === vaultId) &&
        o.savings > 0,
    );
  }, [effectiveOffers, pricing, vaultId, displayCurrency]);

  const primaryOffer = matchingOffers[0] ?? null;
  if (!primaryOffer) return null;

  const partnerVaults = primaryOffer.vaultItems.filter((vi) => vi.vaultId !== vaultId);

  const handleUnlockBundle = async () => {
    if (!previewOffer || startingCheckout) return;
    if (!user) {
      window.location.href = '/register';
      return;
    }
    setStartingCheckout(true);
    try {
      const started = await purchaseBundleOffer({
        offerId: previewOffer.id,
        selectedVaultIds: previewOffer.vaultItems.map((vi) => vi.vaultId),
        durationDays: previewOffer.durationDays,
        currency: previewOffer.currency,
      });
      setPreviewOffer(null);
      router.push(
        `/checkout/${started.paymentId}?returnTo=${encodeURIComponent(
          `/opportunities?vaultId=${encodeURIComponent(vaultId)}`,
        )}`,
      );
    } catch (err) {
      setStartingCheckout(false);
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-2xl border border-[#D6952F]/45 bg-gradient-to-br from-[#061B36] via-[#0B2344] to-[#0E2E58] p-4 sm:p-5 text-white shadow-md">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#D6952F]/20 blur-2xl"
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/40 bg-[#D6952F]/20 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
              <HiSparkles className="h-3 w-3" />
              Bundle &amp; Save {primaryOffer.savingsPercentage}%
            </span>
            <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-300">
              Save {formatPrice(primaryOffer.savings, primaryOffer.currency)}
            </span>
          </div>

          <h4 className="mt-2.5 text-sm sm:text-base font-extrabold leading-snug">
            {partnerVaults.length > 0
              ? `Add ${partnerVaults.map((p) => p.vaultName).join(' & ')} in a Bundle`
              : primaryOffer.title}
          </h4>
          <p className="mt-1 text-xs text-[#C9D3EA]">
            Unlock all {primaryOffer.vaultItems.length} vaults together for{' '}
            <strong className="text-[#F0C27B]">
              {formatPrice(primaryOffer.finalPrice, primaryOffer.currency)}
            </strong>{' '}
            instead of{' '}
            <span className="line-through text-slate-400">
              {formatPrice(primaryOffer.individualTotal, primaryOffer.currency)}
            </span>
            .
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOffer(primaryOffer)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#E3AA4D] px-3.5 py-2 text-xs font-bold text-[#061B36] shadow-sm transition hover:brightness-105 cursor-pointer"
            >
              <HiGift className="h-3.5 w-3.5" />
              <span>Preview Bundle Deal</span>
            </button>
            <Link
              href="/bundles"
              className="inline-flex items-center gap-1 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10 transition no-underline"
            >
              <span>Build Bundle</span>
              <HiArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Bundle Preview Modal */}
      {previewOffer &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#041122]/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Bundle Deal Summary"
            onClick={(e) => {
              if (e.target === e.currentTarget && !startingCheckout) {
                setPreviewOffer(null);
              }
            }}
          >
            <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-[#D6952F]/40 bg-white text-[#061B36] shadow-2xl dark:bg-[#0B1E38] dark:text-white">
              <div className="flex items-start justify-between gap-3 bg-[#061B36] px-5 py-4 text-white">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
                    {previewOffer.badgeText || 'Bundle Offer'}
                  </span>
                  <h4 className="mt-0.5 text-base font-extrabold">{previewOffer.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOffer(null)}
                  aria-label="Close"
                  className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <HiXMark className="h-5 w-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  {previewOffer.vaultItems.map((vi) => (
                    <div
                      key={vi.vaultId}
                      className="flex items-center justify-between rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-2 text-xs dark:border-[#1E3557] dark:bg-[#08172E]"
                    >
                      <span className="flex items-center gap-2 font-bold">
                        <HiCheckCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{vi.vaultName}</span>
                      </span>
                      <span className="text-[#5B6479] dark:text-slate-400">
                        {formatPrice(vi.unitPrice, vi.currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#E9E5DC] bg-[#FAF8F5] p-3.5 text-xs space-y-1.5 dark:border-[#1E3557] dark:bg-[#08172E]">
                  <div className="flex justify-between">
                    <span className="text-[#5B6479] dark:text-slate-400">
                      Regular Combined Total
                    </span>
                    <span className="line-through text-[#8A95A5]">
                      {formatPrice(previewOffer.individualTotal, previewOffer.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      Bundle Savings ({previewOffer.savingsPercentage}%)
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      -{formatPrice(previewOffer.savings, previewOffer.currency)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E9E5DC] pt-2 text-sm dark:border-[#1E3557]">
                    <span className="font-extrabold">
                      Bundle Total ({previewOffer.totalAccessDays}d)
                    </span>
                    <span className="text-lg font-extrabold text-[#D6952F] dark:text-[#F0C27B]">
                      {formatPrice(previewOffer.finalPrice, previewOffer.currency)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={startingCheckout}
                    onClick={() => setPreviewOffer(null)}
                    className="rounded-xl border border-[#E9E5DC] px-4 py-2 text-xs font-bold text-[#5B6479] hover:bg-slate-50 dark:border-[#1E3557] dark:text-slate-300 cursor-pointer disabled:opacity-50"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    disabled={startingCheckout}
                    onClick={handleUnlockBundle}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#B37E28] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105 cursor-pointer disabled:opacity-50"
                  >
                    <HiLockOpen className="h-3.5 w-3.5" />
                    <span>
                      {startingCheckout
                        ? 'Connecting...'
                        : `Unlock ${previewOffer.vaultItems.length === 2 ? 'Both' : 'All'} Vaults`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
