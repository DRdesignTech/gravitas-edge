'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { scrollToAnchor } from '@/lib/scroll';
import { fetchPublicOffers, fetchPublicPricing } from '@/lib/services';
import { BundleOfferRecord, PricingGroup } from '@/lib/types';
import { useCurrency } from '@/components/currency/CurrencyProvider';
import { resolveBundleOffers, ResolvedBundleOffer } from '@/lib/offers';

export default function WelcomeSplashModal() {
  const pathname = usePathname();
  const router = useRouter();
  const { currency: displayCurrency, formatPrice } = useCurrency();
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<PricingGroup[]>([]);
  const [offers, setOffers] = useState<BundleOfferRecord[]>([]);
  const [offersLoaded, setOffersLoaded] = useState(false);

  const loadLiveOffers = () => {
    Promise.all([fetchPublicPricing(), fetchPublicOffers()])
      .then(([pricingRes, offersRes]) => {
        if (Array.isArray(pricingRes)) setGroups(pricingRes);
        if (Array.isArray(offersRes)) setOffers(offersRes);
      })
      .catch(() => {
        // Fallback silently; never show synthetic offers
      })
      .finally(() => setOffersLoaded(true));
  };

  useEffect(() => {
    // Only auto-show on the homepage on first visit, and only if active offers exist
    if (pathname === '/') {
      const shownBefore = sessionStorage.getItem('ge_splash_shown');
      if (!shownBefore) {
        loadLiveOffers();
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (pathname !== '/' || !offersLoaded) return;
    const shownBefore = sessionStorage.getItem('ge_splash_shown');
    if (shownBefore || offers.length === 0) return;

    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem('ge_splash_shown', 'true');
    }, 1500);
    return () => clearTimeout(timer);
  }, [pathname, offersLoaded, offers.length]);

  useEffect(() => {
    const handleOpen = () => {
      setOpen(true);
      if (!offersLoaded) {
        loadLiveOffers();
      }
    };
    window.addEventListener('open-splash-modal', handleOpen);
    return () => window.removeEventListener('open-splash-modal', handleOpen);
  }, [offersLoaded]);

  const highlightedOffers = useMemo<ResolvedBundleOffer[]>(() => {
    if (groups.length < 1 || offers.length === 0) return [];
    const all = resolveBundleOffers(offers, groups, displayCurrency);
    const fixed = all.find((o) => o.type === 'FIXED_BUNDLE');
    const pickN = all.find((o) => o.type === 'PICK_N_BUNDLE');
    const list: ResolvedBundleOffer[] = [];
    if (fixed) list.push(fixed);
    if (pickN) list.push(pickN);
    for (const item of all) {
      if (list.length >= 2) break;
      if (!list.some((x) => x.id === item.id)) list.push(item);
    }
    return list;
  }, [offers, groups, displayCurrency]);

  const maxSavingsPct = useMemo(() => {
    if (highlightedOffers.length === 0) return 0;
    return Math.max(0, ...highlightedOffers.map((o) => o.savingsPercentage));
  }, [highlightedOffers]);

  const handleBuildBundle = () => {
    setOpen(false);
    router.push('/bundles');
  };

  const handleFreePreview = (e: React.MouseEvent) => {
    setOpen(false);
    if (pathname === '/') {
      e.preventDefault();
      scrollToAnchor('free-preview');
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#061B36]/[0.62] backdrop-blur-[3px] font-sans animate-in fade-in duration-300"
      id="splashBg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="splashTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="relative w-full max-w-[440px] rounded-[24px] overflow-hidden bg-white dark:bg-[#0C1E38] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] animate-in zoom-in-95 duration-300"
        id="splash"
      >
        {/* Header Banner */}
        <div className="relative text-center px-[26px] pt-7 pb-6 text-white bg-[radial-gradient(400px_200px_at_80%_0%,#2A4566,transparent),linear-gradient(150deg,#061B36,#0E2B52)]">
          <button
            type="button"
            className="absolute top-2.5 left-3 w-[30px] h-[30px] rounded-full border-0 bg-white/[0.12] hover:bg-white/20 text-white text-[1.1rem] flex items-center justify-center z-10 transition-colors cursor-pointer"
            id="spX"
            aria-label="Close offer"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
          {maxSavingsPct > 0 && (
            <div className="absolute -right-[18px] -top-[18px] w-24 h-24 rounded-full bg-gradient-to-br from-[#F0C27B] to-[#C8842D] text-[#061B36] flex flex-col items-center justify-center font-extrabold text-[1.25rem] leading-none rotate-12 shadow-[0_10px_20px_-8px_rgba(0,0,0,0.5)] select-none pointer-events-none">
              <div>
                {maxSavingsPct}%
                <small className="block text-[0.58rem] tracking-[0.1em] font-bold">OFF</small>
              </div>
            </div>
          )}
          <span className="inline-block bg-[#D6952F] text-[#061B36] font-extrabold text-[0.7rem] tracking-[0.12em] px-3 py-1 rounded-full mb-3 uppercase">
            BUNDLE OFFER
          </span>
          <h3
            id="splashTitle"
            className="text-white font-bold text-[1.45rem] sm:text-[1.55rem] leading-[1.2] font-sans"
          >
            Multi-Vault Bundles &amp;
            <br />
            <span className="text-[#F0C27B]">Pick-Any-N Vault Savings</span>
          </h3>
          <p className="text-[#C9D3EA] text-[0.86rem] mt-2 font-normal">
            Combine 2+ Opportunity Vaults in one checkout — every included vault unlocks together
            instantly.
          </p>
        </div>

        {/* Live Bundle Comparison Rows & CTAs */}
        <div className="p-[20px_22px_22px] flex flex-col gap-2.5 bg-white dark:bg-[#0C1E38] text-[#1A2236] dark:text-white">
          {highlightedOffers.length > 0 ? (
            highlightedOffers.map((offer) => (
              <button
                key={offer.id}
                type="button"
                onClick={handleBuildBundle}
                className="flex w-full justify-between items-center gap-2.5 border border-[#E9E5DC] hover:border-[#D6952F] rounded-[12px] p-[11px_14px] text-[0.84rem] text-left transition-colors dark:border-[#1E3557] dark:bg-[#08172E] cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <b className="text-[#061B36] dark:text-white font-bold truncate">
                      {offer.title}
                    </b>
                    {offer.type === 'PICK_N_BUNDLE' && (
                      <span className="rounded-full bg-[#D6952F]/15 px-2 py-0.5 text-[10px] font-bold text-[#9C6424] dark:text-[#F0C27B]">
                        Pick Any {offer.minVaults}
                      </span>
                    )}
                  </div>
                  <small className="text-[#5B6479] dark:text-[#AEB9D6] text-[0.75rem] block mt-0.5 truncate">
                    {offer.type === 'PICK_N_BUNDLE'
                      ? `Choose any ${offer.minVaults} eligible vaults · Save ${offer.savingsPercentage}%`
                      : offer.vaultItems
                          .map((v) => v.vaultName.replace(/\s*Vault$/i, ''))
                          .join(' + ')}
                  </small>
                </div>
                <div className="text-right whitespace-nowrap shrink-0">
                  {offer.individualTotal > offer.finalPrice && (
                    <s className="text-[#5B6479] dark:text-slate-400 text-[0.75rem] block line-through">
                      {formatPrice(offer.individualTotal, offer.currency)}
                    </s>
                  )}
                  <strong className="text-[#15803D] dark:text-[#4ADE80] text-[1rem] font-bold">
                    {formatPrice(offer.finalPrice, offer.currency)}
                  </strong>
                  <small className="text-[#5B6479] dark:text-slate-400 text-[0.75rem]">
                    {offer.durationDays === 30 ? '/mo' : `/${offer.durationDays}d`}
                  </small>
                </div>
              </button>
            ))
          ) : (
            <div className="rounded-[12px] border border-[#E9E5DC] dark:border-[#1E3557] p-3.5 text-center text-xs text-[#5B6479] dark:text-[#AEB9D6]">
              Explore curated vault duo bundles or pick any 2+ vaults together to unlock instant
              multi-vault savings.
            </div>
          )}

          <div className="flex gap-2 mt-1.5">
            <button
              type="button"
              className="flex-1 justify-center whitespace-nowrap py-3 px-3 rounded-full font-bold text-[0.95rem] bg-[#D6952F] hover:bg-[#C8842D] text-[#061B36] transition-colors flex items-center border-0 cursor-pointer"
              id="spGo"
              onClick={handleBuildBundle}
            >
              Build my bundle
            </button>
            <Link
              className="flex-1 justify-center whitespace-nowrap py-3 px-3 rounded-full font-bold text-[0.95rem] bg-transparent hover:bg-[#061B36]/[0.04] text-[#061B36] dark:text-white border border-[#E9E5DC] dark:border-[#1E3557] transition-colors flex items-center cursor-pointer no-underline"
              id="spPrev"
              href="/opportunities"
              onClick={handleFreePreview}
            >
              Free Preview
            </Link>
          </div>

          <div className="text-[0.7rem] text-[#5B6479] dark:text-slate-400 text-center mt-1">
            All included vaults unlock simultaneously upon bundle checkout. Plus applicable taxes.
          </div>
        </div>
      </div>
    </div>
  );
}
