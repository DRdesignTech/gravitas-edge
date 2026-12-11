import React from 'react';

interface EyebrowProps {
  children: React.ReactNode;
  invert?: boolean;
  align?: 'center' | 'left';
  className?: string;
}

/**
 * Shared editorial pill eyebrow badge matching the "HOW IT WORKS" header strip.
 */
export default function Eyebrow({
  children,
  invert = false,
  align = 'center',
  className = '',
}: EyebrowProps) {
  return (
    <div
      className={`flex items-center gap-3 sm:gap-4 ${
        align === 'center' ? 'justify-center' : 'justify-start'
      } ${className}`}
    >
      {align === 'center' && (
        <span
          aria-hidden="true"
          className="h-px w-10 sm:w-24 bg-gradient-to-r from-transparent to-[#C8943E]/70"
        />
      )}
      <span
        className={`inline-flex items-center rounded-full border px-4 py-1 text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] shadow-2xs ${
          invert
            ? 'border-[#C8943E]/45 bg-[#061B36]/85 text-[#F0C27B]'
            : 'border-[#D9C7A3] bg-white/90 text-[#475569] dark:border-[#C8943E]/35 dark:bg-[#0D2038] dark:text-[#F0C27B]'
        }`}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className="h-px w-10 sm:w-24 bg-gradient-to-l from-transparent to-[#C8943E]/70"
      />
    </div>
  );
}
