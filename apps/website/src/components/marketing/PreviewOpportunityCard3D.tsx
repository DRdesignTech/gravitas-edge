'use client';

import { useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { Opportunity } from '@/lib/types';
import { formatDate, isMeaningful } from '@/lib/format';
import ScrollReveal from './ScrollReveal';
import {
  HiIdentification,
  HiArchiveBox,
  HiMapPin,
  HiSquare3Stack3D,
  HiLockClosed,
  HiLockOpen,
  HiArrowRight,
} from 'react-icons/hi2';

function formatJobId(o: Opportunity): string {
  if (o.jobId) return o.jobId;
  if (o.externalRef) return o.externalRef;
  const clean = (o.id || '').replace(/[^a-zA-Z0-9]/g, '').slice(-6).toUpperCase();
  return `G-${clean || '000000'}`;
}

export default function PreviewOpportunityCard3D({
  o,
  idx,
  onUnlock,
}: {
  o: Opportunity;
  idx: number;
  onUnlock: (opp: Opportunity) => void;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });

  const isUnlocked = Boolean(o.isFullAccess);
  const vaultName = o.vaults && o.vaults.length > 0 ? o.vaults[0].name : null;
  const locationText = o.location || o.country || 'Global';
  const dateText = formatDate(o.publishedDate || o.createdAt);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      mx: px * 100,
      my: py * 100,
      hovering: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, hovering: false });
  };

  return (
    <ScrollReveal delay={(idx % 3) * 70} className="h-full">
      <div style={{ perspective: '1100px' }} className="h-full">
        <div
          onMouseEnter={() => setTilt((prev) => ({ ...prev, hovering: true }))}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            transformStyle: 'preserve-3d',
            transform: tilt.hovering
              ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-5px)`
              : 'rotateX(0deg) rotateY(0deg) translateY(0px)',
            transition: tilt.hovering
              ? 'transform 120ms ease-out, border-color 300ms, box-shadow 300ms'
              : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms, box-shadow 300ms',
          }}
          className="group relative flex h-full flex-col justify-between overflow-hidden rounded-[14px] sm:rounded-[22px] border border-[#E9E5DC] bg-white px-3 py-2.5 sm:p-5 text-left shadow-[0_10px_28px_-18px_rgba(6,27,54,0.2)] hover:border-[#D6952F] hover:shadow-[0_22px_44px_-18px_rgba(6,27,54,0.24)] dark:border-white/10 dark:bg-[#0C1E38] dark:hover:border-[#D6952F]/75"
        >
          {/* Cursor-following subtle gold spotlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[22px] transition-opacity duration-300"
            style={{
              opacity: tilt.hovering ? 1 : 0,
              background: `radial-gradient(280px circle at ${tilt.mx}% ${tilt.my}%, rgba(214, 149, 47, 0.12), transparent 70%)`,
            }}
          />

          <div className="relative z-10">
            {/* Header Row: Title + Premium/Unlocked Pill */}
            <div className="flex items-center sm:items-start justify-between gap-2 sm:gap-2.5">
              <h4 className="min-w-0 flex-1 truncate text-[0.84rem] sm:text-[1.02rem] font-extrabold text-[#061B36] transition-colors group-hover:text-[#B37517] dark:text-[#F2F5FA] dark:group-hover:text-[#F0C27B]">
                <Link href={`/opportunities/${o.id}`} className="hover:underline">
                  {o.title}
                </Link>
              </h4>
              <span
                className={`shrink-0 rounded-full px-2 sm:px-3 py-0.5 text-[9.5px] sm:text-[11px] font-bold ${
                  isUnlocked
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-[#D6952F]/85 text-[#061B36]'
                }`}
              >
                {isUnlocked ? 'Unlocked' : 'Premium'}
              </span>
            </div>

            {/* Reference Pills — compact single row on mobile, full stacked pills on desktop */}
            <div className="mt-1.5 sm:mt-3 flex flex-nowrap sm:flex-col items-center sm:items-start gap-1 sm:gap-2 overflow-hidden">
              {isMeaningful(o.salary) && (
                <div className="shrink-0 max-w-full truncate rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-medium text-[#061B36] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
                  {o.salary}
                </div>
              )}

              <div className="inline-flex shrink-0 sm:max-w-full items-center gap-1 sm:gap-1.5 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-medium text-[#4A5568] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                <HiIdentification className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#5B6479] dark:text-slate-400" />
                <span className="truncate">
                  <span className="hidden sm:inline">Job ID: </span>
                  {formatJobId(o)}
                </span>
              </div>

              {vaultName && (
                <div className="inline-flex min-w-0 sm:max-w-full items-center gap-1 sm:gap-1.5 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-medium text-[#4A5568] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  <HiArchiveBox className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#5B6479] dark:text-slate-400" />
                  <span className="truncate">{vaultName}</span>
                </div>
              )}

              <div className="inline-flex shrink-0 sm:max-w-full items-center gap-1 sm:gap-1.5 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-medium text-[#4A5568] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                <HiMapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#5B6479] dark:text-slate-400" />
                <span className="truncate max-w-[80px] sm:max-w-none">{locationText}</span>
              </div>

              {o.industry && (
                <div className="hidden sm:inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-1 text-xs font-medium text-[#4A5568] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  <HiSquare3Stack3D className="h-3.5 w-3.5 shrink-0 text-[#5B6479] dark:text-slate-400" />
                  <span className="truncate">{o.industry}</span>
                </div>
              )}
            </div>
          </div>

          {/* Access Callout + Footer */}
          <div className="relative z-10 mt-2 sm:mt-4">
            {isUnlocked ? (
              <Link
                href={`/opportunities/${o.id}`}
                className="flex w-full items-center justify-between gap-2 sm:gap-3 rounded-xl sm:rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 transition hover:border-emerald-500/60"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <span className="flex h-6 w-6 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[#061B36] text-emerald-400">
                    <HiLockOpen className="h-3 w-3 sm:h-4 sm:w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Open Access
                    </span>
                    <span className="block truncate text-[11px] sm:text-xs font-bold sm:font-extrabold text-[#061B36] dark:text-white">
                      View full details
                    </span>
                  </div>
                </div>
                <span className="flex h-6 w-6 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                  <HiArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onUnlock(o)}
                className="flex w-full items-center justify-between gap-2 sm:gap-3 rounded-xl sm:rounded-2xl border border-[#D6952F]/35 bg-gradient-to-r from-[#FFF9EC] via-[#FDF3DC] to-[#FAF0D4] px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 text-left transition hover:border-[#D6952F] cursor-pointer dark:from-[#122645] dark:via-[#152B4D] dark:to-[#183056]"
              >
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <span className="flex h-6 w-6 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full bg-[#061B36] text-[#F0C27B]">
                    <HiLockClosed className="h-3 w-3 sm:h-4 sm:w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-[#9C6424] dark:text-[#F0C27B]">
                      Premium Access
                    </span>
                    <span className="block truncate text-[11px] sm:text-xs font-bold sm:font-extrabold text-[#061B36] dark:text-white">
                      Unlock full details
                    </span>
                  </div>
                </div>
                <span className="flex h-6 w-6 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-[#D6952F] text-white transition-transform duration-200 group-hover:translate-x-0.5">
                  <HiArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
                </span>
              </button>
            )}

            {/* Footer: Country/Region Pill + Date */}
            <div className="mt-1.5 sm:mt-3 flex items-center justify-between gap-2 border-t border-[#F0ECE1] pt-1.5 sm:pt-2.5 text-[10px] sm:text-xs dark:border-white/10">
              <span className="rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2 py-0 sm:px-2.5 sm:py-0.5 text-[10px] sm:text-[11px] font-medium text-[#4A5568] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                {o.country || 'Global'}
              </span>
              {dateText && (
                <span className="text-[10px] sm:text-[11px] font-medium text-[#6B768B] dark:text-slate-400">
                  {dateText}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </ScrollReveal>
  );
}
