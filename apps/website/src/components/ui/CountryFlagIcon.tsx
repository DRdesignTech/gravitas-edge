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

    case 'EU':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#003399" />
          <circle cx="12" cy="3.2" r="0.65" fill="#FFCC00" />
          <circle cx="14.4" cy="3.9" r="0.65" fill="#FFCC00" />
          <circle cx="16.1" cy="5.6" r="0.65" fill="#FFCC00" />
          <circle cx="16.8" cy="8" r="0.65" fill="#FFCC00" />
          <circle cx="16.1" cy="10.4" r="0.65" fill="#FFCC00" />
          <circle cx="14.4" cy="12.1" r="0.65" fill="#FFCC00" />
          <circle cx="12" cy="12.8" r="0.65" fill="#FFCC00" />
          <circle cx="9.6" cy="12.1" r="0.65" fill="#FFCC00" />
          <circle cx="7.9" cy="10.4" r="0.65" fill="#FFCC00" />
          <circle cx="7.2" cy="8" r="0.65" fill="#FFCC00" />
          <circle cx="7.9" cy="5.6" r="0.65" fill="#FFCC00" />
          <circle cx="9.6" cy="3.9" r="0.65" fill="#FFCC00" />
        </svg>
      );

    case 'SA':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#006C35" />
          <rect x="6" y="10.5" width="12" height="1.2" rx="0.6" fill="#FFFFFF" />
          <path
            d="M7.5 5.8 C9.5 4.8, 14.5 4.8, 16.5 5.8 C15 7.2, 9 7.2, 7.5 5.8 Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'CN':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#DE2910" />
          <polygon
            points="5,2.5 5.8,4.9 8.2,4.9 6.3,6.3 7,8.7 5,7.2 3,8.7 3.7,6.3 1.8,4.9 4.2,4.9"
            fill="#FFDE00"
          />
          <circle cx="9.6" cy="2.6" r="0.65" fill="#FFDE00" />
          <circle cx="11" cy="4.2" r="0.65" fill="#FFDE00" />
          <circle cx="11" cy="6.4" r="0.65" fill="#FFDE00" />
          <circle cx="9.6" cy="8" r="0.65" fill="#FFDE00" />
        </svg>
      );

    case 'JP':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="4.4" fill="#BC002D" />
        </svg>
      );

    case 'CH':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#FF0000" />
          <rect x="10.2" y="3.5" width="3.6" height="9" fill="#FFFFFF" />
          <rect x="7.5" y="6.2" width="9" height="3.6" fill="#FFFFFF" />
        </svg>
      );

    case 'HK':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#DE2910" />
          <circle
            cx="12"
            cy="8"
            r="3.4"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeDasharray="2.2 1.8"
          />
          <circle cx="12" cy="8" r="1.2" fill="#FFFFFF" />
        </svg>
      );

    case 'KR':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#FFFFFF" />
          <circle cx="12" cy="8" r="3.6" fill="#CD2E3A" />
          <path
            d="M8.4 8 A3.6 3.6 0 0 0 15.6 8 A1.8 1.8 0 0 1 12 8 A1.8 1.8 0 0 0 8.4 8 Z"
            fill="#0047A0"
          />
          <rect x="4" y="3.2" width="3" height="0.8" fill="#000000" />
          <rect x="17" y="3.2" width="3" height="0.8" fill="#000000" />
          <rect x="4" y="12" width="3" height="0.8" fill="#000000" />
          <rect x="17" y="12" width="3" height="0.8" fill="#000000" />
        </svg>
      );

    case 'NZ':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#00247D" />
          <rect width="11" height="8" fill="#012169" />
          <path d="M5.5 0 V8 M0 4 H11" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M5.5 0 V8 M0 4 H11" stroke="#CC142B" strokeWidth="1.1" />
          <circle cx="18" cy="3.6" r="0.9" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="15.5" cy="7.2" r="0.85" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="20.5" cy="6.8" r="0.85" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
          <circle cx="18" cy="12" r="1" fill="#CC142B" stroke="#FFFFFF" strokeWidth="0.4" />
        </svg>
      );

    case 'ZA':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="8" y="0" fill="#E03C31" />
          <rect width="24" height="8" y="8" fill="#001489" />
          <polygon points="0,0 10,8 0,16" fill="#007749" />
          <polygon points="0,2.5 6.8,8 0,13.5" fill="#000000" />
          <rect x="9" y="6.6" width="15" height="2.8" fill="#007749" />
        </svg>
      );

    case 'BR':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#009B3A" />
          <polygon points="12,2 21,8 12,14 3,8" fill="#FEDF00" />
          <circle cx="12" cy="8" r="3" fill="#002776" />
        </svg>
      );

    case 'MX':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="8" height="16" x="0" fill="#006847" />
          <rect width="8" height="16" x="8" fill="#FFFFFF" />
          <rect width="8" height="16" x="16" fill="#CE1126" />
          <circle cx="12" cy="8" r="1.6" fill="#8B5A2B" />
        </svg>
      );

    case 'QA':
      return (
        <svg viewBox="0 0 24 16" className={baseClass} aria-hidden="true">
          <rect width="24" height="16" fill="#8D1B3D" />
          <polygon
            points="0,0 7.5,0 6,1.6 7.5,3.2 6,4.8 7.5,6.4 6,8 7.5,9.6 6,11.2 7.5,12.8 6,14.4 7.5,16 0,16"
            fill="#FFFFFF"
          />
        </svg>
      );

    default:
      if (fallbackEmoji) {
        return <span aria-hidden="true">{fallbackEmoji}</span>;
      }
      return <HiGlobeAmericas className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}
