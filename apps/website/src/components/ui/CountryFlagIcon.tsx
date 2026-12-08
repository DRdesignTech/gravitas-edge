'use client';

import { useId } from 'react';
import { HiComputerDesktop, HiGlobeAmericas } from 'react-icons/hi2';

interface CountryFlagIconProps {
  isoCode: string;
  fallbackEmoji?: string;
  className?: string;
}

/**
 * Crisp inline SVG flag/region icon for quick-hub buttons and status labels.
 * Avoids OS emoji rendering gaps (e.g. Windows rendering regional flags as "IN"/"GB").
 */
export default function CountryFlagIcon({
  isoCode,
  fallbackEmoji,
  className = 'h-3.5 w-5',
}: CountryFlagIconProps) {
  const uid = useId().replace(/:/g, '');
  const code = isoCode.toUpperCase();

  if (code === 'REMOTE') {
    return <HiComputerDesktop className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }

  const baseClass = `inline-block shrink-0 rounded-[2px] ring-1 ring-black/10 dark:ring-white/15 ${className}`;

  switch (code) {
    case 'IN':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#FF9933" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#138808" />
          <circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" strokeWidth="0.7" />
          <circle cx="12" cy="8" r="0.55" fill="#000080" />
        </svg>
      );

    case 'GB':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <defs>
            <clipPath id={`gb-${uid}`}>
              <rect width="24" height="16" rx="1.5" />
            </clipPath>
          </defs>
          <g clipPath={`url(#gb-${uid})`}>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0 L24 16 M24 0 L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
            <path d="M0 0 L24 16 M24 0 L0 16" stroke="#C8102E" strokeWidth="1.6" />
            <path d="M12 0 V16 M0 8 H24" stroke="#FFFFFF" strokeWidth="4.8" />
            <path d="M12 0 V16 M0 8 H24" stroke="#C8102E" strokeWidth="2.8" />
          </g>
        </svg>
      );

    case 'AE':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#00732F" />
          <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
          <rect width="24" height="5.33" y="10.67" fill="#000000" />
          <rect width="6.2" height="16" x="0" y="0" fill="#FF0000" />
        </svg>
      );

    case 'US':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <rect width="24" height="2.29" y="0" fill="#B22234" />
          <rect width="24" height="2.29" y="4.57" fill="#B22234" />
          <rect width="24" height="2.29" y="9.14" fill="#B22234" />
          <rect width="24" height="2.29" y="13.71" fill="#B22234" />
          <rect width="11" height="9.14" x="0" y="0" fill="#3C3B6E" />
          <circle cx="2.5" cy="2.2" r="0.6" fill="#FFFFFF" />
          <circle cx="5.5" cy="2.2" r="0.6" fill="#FFFFFF" />
          <circle cx="8.5" cy="2.2" r="0.6" fill="#FFFFFF" />
          <circle cx="4" cy="4.6" r="0.6" fill="#FFFFFF" />
          <circle cx="7" cy="4.6" r="0.6" fill="#FFFFFF" />
          <circle cx="2.5" cy="7" r="0.6" fill="#FFFFFF" />
          <circle cx="5.5" cy="7" r="0.6" fill="#FFFFFF" />
          <circle cx="8.5" cy="7" r="0.6" fill="#FFFFFF" />
        </svg>
      );

    case 'SG':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="8" y="0" fill="#EF3340" />
          <rect width="24" height="8" y="8" fill="#FFFFFF" />
          <circle cx="5.5" cy="4" r="2.3" fill="#FFFFFF" />
          <circle cx="6.4" cy="4" r="1.95" fill="#EF3340" />
          <circle cx="7.4" cy="2.6" r="0.45" fill="#FFFFFF" />
          <circle cx="8.8" cy="3.5" r="0.45" fill="#FFFFFF" />
          <circle cx="8.3" cy="5.1" r="0.45" fill="#FFFFFF" />
          <circle cx="6.7" cy="5.1" r="0.45" fill="#FFFFFF" />
          <circle cx="6.2" cy="3.5" r="0.45" fill="#FFFFFF" />
        </svg>
      );

    case 'DE':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="5.33" y="0" fill="#000000" />
          <rect width="24" height="5.34" y="5.33" fill="#DD0000" />
          <rect width="24" height="5.33" y="10.67" fill="#FFCE00" />
        </svg>
      );

    case 'CA':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="6" height="16" x="0" fill="#FF0000" />
          <rect width="12" height="16" x="6" fill="#FFFFFF" />
          <rect width="6" height="16" x="18" fill="#FF0000" />
          <path
            d="M12 3.2 L12.9 5.5 L14.8 5.1 L13.8 7.1 L15.5 7.9 L14.4 9.5 L12.5 9.2 L12.5 12.6 L11.5 12.6 L11.5 9.2 L9.6 9.5 L8.5 7.9 L10.2 7.1 L9.2 5.1 L11.1 5.5 Z"
            fill="#FF0000"
          />
        </svg>
      );

    case 'AU':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <defs>
            <clipPath id={`au-${uid}`}>
              <rect width="11" height="8" />
            </clipPath>
          </defs>
          <rect width="24" height="16" fill="#00008B" />
          <g clipPath={`url(#au-${uid})`}>
            <path d="M0 0 L11 8 M11 0 L0 8" stroke="#FFFFFF" strokeWidth="1.6" />
            <path d="M0 0 L11 8 M11 0 L0 8" stroke="#C8102E" strokeWidth="0.8" />
            <path d="M5.5 0 V8 M0 4 H11" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M5.5 0 V8 M0 4 H11" stroke="#C8102E" strokeWidth="1.3" />
          </g>
          <circle cx="5.5" cy="12" r="1.2" fill="#FFFFFF" />
          <circle cx="18" cy="3.5" r="0.8" fill="#FFFFFF" />
          <circle cx="15.5" cy="6.8" r="0.7" fill="#FFFFFF" />
          <circle cx="20.5" cy="6.5" r="0.7" fill="#FFFFFF" />
          <circle cx="18" cy="12" r="0.85" fill="#FFFFFF" />
          <circle cx="19.5" cy="9.2" r="0.55" fill="#FFFFFF" />
        </svg>
      );

    default:
      if (fallbackEmoji) {
        return <span aria-hidden="true">{fallbackEmoji}</span>;
      }
      return <HiGlobeAmericas className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}
