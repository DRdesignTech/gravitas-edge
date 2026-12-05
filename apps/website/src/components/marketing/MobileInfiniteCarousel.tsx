'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface MobileInfiniteCarouselProps<T> {
  items: readonly T[];
  getKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number, isClone: boolean) => ReactNode;
  durationSeconds?: number;
  className?: string;
  itemClassName?: string;
  forcePaused?: boolean;
  ariaLabel?: string;
  edgeFadeClassName?: string;
}

/**
 * Continuous seamless circular horizontal marquee carousel for mobile viewports.
 * Duplicates the track cleanly (`translateX(0) -> translateX(-50%)`) and pauses
 * cleanly on touch, hover, or focus-within so interactive buttons stay easy to tap.
 */
export default function MobileInfiniteCarousel<T>({
  items,
  getKey,
  renderItem,
  durationSeconds = 20,
  className = '',
  itemClassName = 'w-[286px] shrink-0 pr-4 flex',
  forcePaused = false,
  ariaLabel = 'Scrolling highlights carousel',
  edgeFadeClassName,
}: MobileInfiniteCarouselProps<T>) {
  const [touchPaused, setTouchPaused] = useState(false);
  const resumeTimerRef = useRef<number | null>(null);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearResumeTimer, [clearResumeTimer]);

  const handlePauseStart = useCallback(() => {
    clearResumeTimer();
    setTouchPaused(true);
  }, [clearResumeTimer]);

  const handlePauseEnd = useCallback(
    (delayMs = 1500) => {
      clearResumeTimer();
      resumeTimerRef.current = window.setTimeout(() => {
        setTouchPaused(false);
        resumeTimerRef.current = null;
      }, delayMs);
    },
    [clearResumeTimer],
  );

  if (items.length === 0) return null;

  if (items.length === 1) {
    return (
      <div className={className} aria-label={ariaLabel}>
        <div className="flex justify-center">
          <div className={itemClassName.replace(/\bpr-\d+\b/g, '')}>
            {renderItem(items[0], 0, false)}
          </div>
        </div>
      </div>
    );
  }

  const isPaused = forcePaused || touchPaused;

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onTouchStart={handlePauseStart}
      onTouchEnd={() => handlePauseEnd(1500)}
      onTouchCancel={() => handlePauseEnd(800)}
    >
      {edgeFadeClassName && (
        <>
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-20 w-5 ${edgeFadeClassName} bg-gradient-to-r to-transparent`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-5 ${edgeFadeClassName} bg-gradient-to-l to-transparent`}
          />
        </>
      )}

      <div
        className={`flex w-max items-stretch animate-mobile-card-marquee ${
          isPaused ? 'ge-marquee-paused' : ''
        }`}
        style={{ animationDuration: `${durationSeconds}s` }}
      >
        <div className="flex shrink-0 items-stretch">
          {items.map((item, idx) => (
            <div key={`a-${getKey(item, idx)}`} className={itemClassName}>
              {renderItem(item, idx, false)}
            </div>
          ))}
        </div>
        <div className="flex shrink-0 items-stretch" aria-hidden="true">
          {items.map((item, idx) => (
            <div key={`b-${getKey(item, idx)}`} className={itemClassName}>
              {renderItem(item, idx, true)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
