'use client';

import type { ReactNode } from 'react';
import { BRAND_LOGO_SRC } from '@/lib/brand';
import ScrollReveal from './ScrollReveal';
import {
  HiArrowUpRight,
  HiChatBubbleLeftRight,
  HiMegaphone,
} from 'react-icons/hi2';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCb0FrAe5VxQRICTf2K';
const WHATSAPP_CHAT_URL = 'https://wa.me/message/5JALY3QF6BTKC1';

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 004.74 1.21c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0012.04 2zm0 18.15a8.2 8.2 0 01-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.21 8.21 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c0 4.54-3.69 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29z" />
    </svg>
  );
}

function VerifiedBadgeIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="#00A884" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-4-4 1.41-1.41L11 14.17l6.59-6.59L19 9l-8 8z" />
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
  title = 'Stay Connected to New Opportunities',
  description = 'Get regular updates on new opportunities, key markets and career insights.',
  actionLabel = 'Join WhatsApp Channel',
  note,
}: WhatsAppChannelProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-6 sm:space-y-8">
      {/* Section Heading */}
      <ScrollReveal className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#00A884]/30 bg-[#00A884]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#008069] dark:text-[#25D366]">
          <WhatsAppIcon className="h-3.5 w-3.5" />
          <span>WhatsApp Connect</span>
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#061B36] sm:text-4xl dark:text-white">
          {title}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[#5B6479] dark:text-[#AEB9D6]">
          {description}
        </p>
      </ScrollReveal>

      {/* Clean Unified Card (Adapts cleanly across small & large screens) */}
      <ScrollReveal delay={80}>
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E5DEC9] bg-gradient-to-br from-[#FCFBF7] via-white to-[#F5EFE2] p-4 sm:p-7 shadow-[0_24px_60px_-28px_rgba(6,27,54,0.18)] dark:border-[#D6952F]/25 dark:from-[#08172E] dark:via-[#0C1E38] dark:to-[#071326]">
          {/* Brand Top Accent Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#061B36] via-[#00A884] to-[#D6952F]"
          />

          {/* Compact Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9E5DC] pb-4 dark:border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#D6952F]/40 bg-white p-1 shadow-2xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={BRAND_LOGO_SRC}
                  alt="Gravitas Edge"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                    Gravitas Edge Official
                  </span>
                  <VerifiedBadgeIcon className="h-4 w-4 shrink-0" />
                </div>
                <p className="truncate text-xs text-[#5B6479] dark:text-[#9FB0CC]">
                  {note ?? 'Direct broadcasts & support via official WhatsApp'}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00A884]/30 bg-[#00A884]/10 px-3 py-1 text-[11px] font-bold text-[#008069] dark:text-[#25D366]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#25D366]" />
              <span>Verified Business</span>
            </span>
          </div>

          {/* Two Direct Action Cards: WhatsApp Channel + WhatsApp Chat */}
          <div className="mt-4 sm:mt-6 grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
            {/* Option 1: WhatsApp Channel */}
            <a
              href={WHATSAPP_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00A884]/60 hover:shadow-[0_14px_32px_-16px_rgba(0,168,132,0.35)] dark:border-white/10 dark:bg-[#10243E] dark:hover:border-[#25D366]/60 no-underline"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#00A884]/12 text-[#008069] dark:text-[#25D366]">
                    <HiMegaphone className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[#00A884]/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#008069] dark:text-[#25D366]">
                    Channel
                  </span>
                </div>

                <h3 className="mt-3.5 text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white">
                  Opportunity Alerts Channel
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5B6479] dark:text-[#AEB9D6]">
                  Follow our official channel for instant notifications when new international roles
                  and market updates are published.
                </p>
              </div>

              <div className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#00A884] px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors group-hover:bg-[#008F6F]">
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>{actionLabel}</span>
                <HiArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>

            {/* Option 2: Direct WhatsApp Chat */}
            <a
              href={WHATSAPP_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-2xl border border-[#E9E5DC] bg-white p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6952F]/70 hover:shadow-[0_14px_32px_-16px_rgba(214,149,47,0.3)] dark:border-white/10 dark:bg-[#10243E] dark:hover:border-[#F0C27B]/60 no-underline"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#061B36] text-[#F6D58A] dark:bg-[#D6952F]/15 dark:text-[#F6D58A]">
                    <HiChatBubbleLeftRight className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-[#D6952F]/30 bg-[#D6952F]/10 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#9A681B] dark:text-[#F6D58A]">
                    Direct Chat
                  </span>
                </div>

                <h3 className="mt-3.5 text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white">
                  Chat With Our Team
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5B6479] dark:text-[#AEB9D6]">
                  Message us directly on WhatsApp for questions about Opportunity Vaults, access
                  plans, or recruiter onboarding.
                </p>
              </div>

              <div className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#061B36] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#F6D58A] transition-colors group-hover:bg-[#0D2B52] dark:bg-[#D6952F] dark:text-[#061B36] dark:group-hover:bg-[#E5A944]">
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>Open WhatsApp Chat</span>
                <HiArrowUpRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
