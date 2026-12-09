'use client';

import type { ReactNode } from 'react';
import { HiArrowRight } from 'react-icons/hi2';
import ScrollReveal from './ScrollReveal';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCb0FrAe5VxQRICTf2K';

function WhatsAppIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 004.74 1.21c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0012.04 2zm0 18.15a8.2 8.2 0 01-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.21 8.21 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c0 4.54-3.69 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29z" />
    </svg>
  );
}

interface WhatsAppChannelProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  note?: ReactNode;
}

export default function WhatsAppChannel({
  title = 'Stay connected through WhatsApp',
  description = 'Get the latest opportunities, alerts and platform updates.',
  actionLabel = 'Join on WhatsApp',
}: WhatsAppChannelProps) {
  return (
    <div className="mx-auto max-w-5xl">
      <ScrollReveal>
        <div className="relative overflow-hidden rounded-2xl sm:rounded-[20px] border border-[#EDE3CE] bg-gradient-to-r from-[#F9F0DD] via-[#FCF7EC] to-[#FFFDF9] px-5 py-5 sm:px-8 sm:py-6 shadow-[0_18px_42px_-22px_rgba(6,27,54,0.16)] dark:border-[#D6952F]/30 dark:from-[#081930] dark:via-[#0B2240] dark:to-[#08172E]">
          {/* Subtle Warm Silk Wave Accents (Left & Bottom-Right Corners matching Reference Image) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 240 160"
            className="pointer-events-none absolute -left-6 -top-6 h-32 w-48 opacity-45 dark:opacity-10"
          >
            <path d="M0,0 C70,15 110,75 40,140 L0,140 Z" fill="#E8D7B4" />
            <path d="M0,0 C95,25 140,95 65,160 L0,160 Z" fill="#EFE2C7" fillOpacity="0.6" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 240 140"
            className="pointer-events-none absolute -bottom-4 -right-4 h-24 w-44 opacity-50 dark:opacity-10"
          >
            <path d="M240,140 C170,130 135,75 215,15 L240,15 Z" fill="#E8D7B4" />
          </svg>

          <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between sm:gap-6">
            {/* Left Group: Rounded Green WhatsApp Badge + Vertical Divider + Title & Subtitle */}
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              <div className="flex h-14 w-14 sm:h-[62px] sm:w-[62px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#28C76F] via-[#1B9E4B] to-[#0D6E33] text-white shadow-[0_10px_22px_-8px_rgba(27,158,75,0.55)] ring-1 ring-white/30">
                <WhatsAppIcon className="h-8 w-8 sm:h-9 sm:w-9" />
              </div>

              <span
                aria-hidden="true"
                className="hidden sm:block h-11 w-px shrink-0 bg-[#DFD2BA] dark:bg-white/15"
              />

              <div className="min-w-0">
                <h2 className="text-lg sm:text-[1.45rem] font-extrabold tracking-tight text-[#061B36] dark:text-white leading-snug">
                  {title}
                </h2>
                <p className="mt-0.5 text-xs sm:text-[0.95rem] text-[#5B6479] dark:text-[#C9D3EA]">
                  {description}
                </p>
              </div>
            </div>

            {/* Right Gold CTA Pill */}
            <a
              href={WHATSAPP_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E6B24C] via-[#DCA136] to-[#D4952A] hover:brightness-105 px-6 py-3 sm:py-3.5 text-sm font-bold text-[#061B36] shadow-[0_10px_24px_-8px_rgba(212,149,42,0.65)] hover:-translate-y-0.5 transition-all no-underline cursor-pointer"
            >
              <span>{actionLabel}</span>
              <HiArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
