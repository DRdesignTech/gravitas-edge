import React from 'react';

/**
 * Primary gold-bordered dark-navy pill CTA styling matching the "Explore Free Preview"
 * button in the How It Works section.
 */
export const PRIMARY_PILL_CTA_CLASS =
  'inline-flex items-center justify-center gap-2.5 rounded-full border border-[#C8943E]/75 bg-gradient-to-b from-[#0B2545] to-[#041226] px-7 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(6,27,54,0.48)] transition-all hover:-translate-y-0.5 hover:border-[#F0C27B] hover:shadow-[0_16px_32px_-10px_rgba(200,148,62,0.45)] disabled:opacity-60 no-underline cursor-pointer dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]';

export const PRIMARY_PILL_CTA_COMPACT_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[#C8943E]/75 bg-gradient-to-b from-[#0B2545] to-[#041226] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_10px_22px_-8px_rgba(6,27,54,0.42)] transition-all hover:-translate-y-0.5 hover:border-[#F0C27B] hover:shadow-[0_12px_26px_-8px_rgba(200,148,62,0.4)] disabled:opacity-60 no-underline cursor-pointer dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]';

export const PRIMARY_PILL_ARROW_CLASS = 'h-4 w-4 shrink-0 text-[#F0C27B] dark:text-[#061B36]';

/**
 * Centered diamond-tipped gold hairlines framing a standalone section CTA pill.
 */
export function SectionCtaFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center gap-3 sm:gap-5 ${className}`}>
      <div aria-hidden="true" className="hidden sm:flex items-center">
        <span className="h-px w-20 md:w-32 bg-gradient-to-r from-transparent to-[#C8943E]/70" />
        <span className="h-1.5 w-1.5 rotate-45 bg-[#C8943E]" />
      </div>
      {children}
      <div aria-hidden="true" className="hidden sm:flex items-center">
        <span className="h-1.5 w-1.5 rotate-45 bg-[#C8943E]" />
        <span className="h-px w-20 md:w-32 bg-gradient-to-l from-transparent to-[#C8943E]/70" />
      </div>
    </div>
  );
}
