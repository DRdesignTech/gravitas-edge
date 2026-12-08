'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  HiBriefcase,
  HiBuildingOffice2,
  HiGift,
  HiShieldCheck,
} from 'react-icons/hi2';
import { fetchPublicRecentActivity } from '@/lib/services';
import { ActivityToastKind, PublicActivityToastItem } from '@/lib/types';

function formatRelativeTime(isoTimestamp?: string | null): string | null {
  if (!isoTimestamp) return null;
  const parsed = new Date(isoTimestamp).getTime();
  if (Number.isNaN(parsed)) return null;
  const diffMinutes = Math.max(0, Math.floor((Date.now() - parsed) / 60000));
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  const hours = Math.floor(diffMinutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getKindIcon(kind: ActivityToastKind) {
  switch (kind) {
    case 'subscription':
      return <HiShieldCheck className="h-5 w-5 text-[#F0C27B]" />;
    case 'offer':
      return <HiGift className="h-5 w-5 text-[#F0C27B]" />;
    case 'vault':
      return <HiBuildingOffice2 className="h-5 w-5 text-[#F0C27B]" />;
    case 'opportunity':
      return <HiBriefcase className="h-5 w-5 text-[#F0C27B]" />;
  }
}

function getKindBadgeText(kind: ActivityToastKind): string {
  switch (kind) {
    case 'subscription':
      return 'Live subscription';
    case 'offer':
      return 'Active offer';
    case 'vault':
      return 'Active vault';
    case 'opportunity':
  return 'Published opportunity';
  }
}

export default function RecentPurchasePopup() {
  const pathname = usePathname();
  const router = useRouter();
  const [items, setItems] = useState<PublicActivityToastItem[]>([]);
  const [currentItem, setCurrentItem] = useState<PublicActivityToastItem | null>(null);
  const [visible, setVisible] = useState(false);
  const [muted, setMuted] = useState(false);
  const indexRef = useRef(0);

  // Load purely dynamic live items from the backend; never show synthetic/static entries
  useEffect(() => {
    if (pathname !== '/' || muted) return;
    let cancelled = false;

    const load = () => {
      fetchPublicRecentActivity()
        .then((res) => {
          if (!cancelled && Array.isArray(res)) {
            setItems(res);
          }
        })
        .catch(() => {
          if (!cancelled) setItems([]);
        });
    };

    load();
    const refreshInterval = setInterval(load, 120000);
    return () => {
      cancelled = true;
      clearInterval(refreshInterval);
    };
  }, [pathname, muted]);

  // Cycle through loaded live items
  useEffect(() => {
    if (pathname !== '/' || muted || items.length === 0) {
      setVisible(false);
      return;
    }

    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    let cycleInterval: ReturnType<typeof setInterval> | null = null;

    const showNext = () => {
      const nextItem = items[indexRef.current % items.length];
      indexRef.current += 1;
      setCurrentItem(nextItem);
      setVisible(true);

      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        setVisible(false);
      }, 6000);
    };

    const initialTimer = setTimeout(() => {
      showNext();
      if (items.length > 1) {
        cycleInterval = setInterval(showNext, 20000);
      }
    }, 5000);

    return () => {
      clearTimeout(initialTimer);
      if (hideTimer) clearTimeout(hideTimer);
      if (cycleInterval) clearInterval(cycleInterval);
    };
  }, [pathname, muted, items]);

  if (pathname !== '/' || muted || !currentItem || items.length === 0) {
    return null;
  }

  const relativeTime = formatRelativeTime(currentItem.timestamp);
  const metaParts = [relativeTime, currentItem.subtitle].filter(
    (part): part is string => Boolean(part && part !== currentItem.title),
  );

  const handlePopupClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setVisible(false);
    router.push(currentItem.href);
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setVisible(false);
    setMuted(true);
  };

  return (
    <div
      className={`spop fixed left-5 bottom-5 z-[65] w-[340px] max-w-[calc(100vw-100px)] bg-white dark:bg-[#0E2340] border border-[#E9E5DC] dark:border-[#1E3557] border-l-4 border-l-[#22C55E] rounded-[14px] shadow-[0_18px_40px_-14px_rgba(6,27,54,0.45)] py-3 pl-3 pr-[34px] flex gap-3 items-center cursor-pointer font-sans transition-all duration-500 ease-[cubic-bezier(0.2,0.9,0.3,1.1)] max-[600px]:left-2.5 max-[600px]:bottom-3 max-[600px]:right-[84px] max-[600px]:w-auto max-[600px]:py-2.5 max-[600px]:pl-2.5 max-[600px]:pr-[30px] ${
        visible
          ? 'show translate-y-0 opacity-100'
          : 'translate-y-[140%] opacity-0 pointer-events-none'
      }`}
      id="salePop"
      role="status"
      aria-live="polite"
      onClick={handlePopupClick}
    >
      <div className="sf flex-[0_0_44px] h-[44px] rounded-[12px] bg-gradient-to-br from-[#061B36] to-[#163056] grid place-items-center relative shrink-0 max-[600px]:flex-[0_0_38px] max-[600px]:h-[38px]">
        {getKindIcon(currentItem.kind)}
        <i className="absolute -right-1 -bottom-1 w-[17px] h-[17px] rounded-full bg-[#16A34A] text-white text-[0.58rem] not-italic grid place-items-center border-2 border-white dark:border-[#0E2340] font-bold">
          ✓
        </i>
      </div>

      <div className="min-w-0 flex-1">
        <div className="st text-[0.8rem] leading-[1.4] text-[#1A2236] dark:text-slate-200 max-[600px]:text-[0.74rem]">
          {currentItem.kind === 'subscription' && (
            <>
              {currentItem.location ? (
                <>
                  Member in <b className="text-[#061B36] dark:text-white font-bold">{currentItem.location}</b> subscribed to{' '}
                </>
              ) : (
                <>New subscription to </>
              )}
              <span className="pl text-[#C8842D] dark:text-[#F0C27B] font-bold">
                {currentItem.title}
              </span>
            </>
          )}

          {currentItem.kind === 'offer' && (
            <>
              Bundle offer live:{' '}
              <span className="pl text-[#C8842D] dark:text-[#F0C27B] font-bold">
                {currentItem.title}
              </span>
            </>
          )}

          {currentItem.kind === 'vault' && (
            <>
              <b className="text-[#061B36] dark:text-white font-bold">{currentItem.title}</b>
              {currentItem.subtitle && (
                <>
                  {' '}
                  — <span className="pl text-[#C8842D] dark:text-[#F0C27B] font-bold">{currentItem.subtitle}</span>
                </>
              )}
            </>
          )}

          {currentItem.kind === 'opportunity' && (
            <>
              New opportunity:{' '}
              <span className="pl text-[#C8842D] dark:text-[#F0C27B] font-bold">
                {currentItem.title}
              </span>
              {currentItem.location && (
                <span className="text-[#5B6479] dark:text-slate-300"> ({currentItem.location})</span>
              )}
            </>
          )}
        </div>

        <div className="sm flex gap-x-2 gap-y-0.5 items-center flex-wrap mt-[3px] text-[0.7rem] text-[#5B6479] dark:text-slate-400">
          {metaParts.length > 0 && currentItem.kind !== 'vault' && (
            <span className="truncate max-w-[165px]">{metaParts.join(' · ')}</span>
          )}
          <span className="lv text-[#15803D] dark:text-emerald-400 font-bold whitespace-nowrap">
            ● {getKindBadgeText(currentItem.kind)}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="sx absolute top-1.5 right-2 bg-transparent border-0 text-[1rem] text-[#5B6479] hover:text-[#061B36] dark:text-slate-400 dark:hover:text-white leading-none p-0.5 cursor-pointer"
        aria-label="Hide activity notifications"
        onClick={handleClose}
      >
        ×
      </button>
    </div>
  );
}
