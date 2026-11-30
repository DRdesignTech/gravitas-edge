'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import ScrollReveal from './ScrollReveal';

export interface FaqItemData {
  id?: number | string;
  question: string;
  answer: string;
}

const REDESIGN_FAQS: FaqItemData[] = [
  {
    question: 'What is Gravitas Edge?',
    answer:
      'An opportunity-information service. We share curated job opportunities and, where available, recruiter or hiring-manager contact details or application pathways. We are not a recruitment agency or placement service and do not guarantee interviews or employment.',
  },
  {
    question: 'Which vaults are available?',
    answer:
      'Multiple seniority- and region-aligned vaults: Early Career (0–5 yrs), Management (5–10 yrs), Leadership (10–15 yrs), Executive & C-Suite (15+ yrs), UAE & Global Access, Remote Cross-Border Access, and Executive Premier Access across international hubs.',
  },
  {
    question: 'Do Global vaults cover multiple regions?',
    answer:
      'Yes. Our Global and UAE & Global vaults cover international executive and leadership opportunities across Europe, the Middle East & GCC, North America, Asia-Pacific, and cross-border remote corridors.',
  },
  {
    question: 'How is my price decided?',
    answer:
      'By your billing region and selected currency. International billing addresses are supported with transparent multi-currency display, and checkout shows the exact final currency, taxes, and renewal terms before you pay.',
  },
  {
    question: 'How does Build Your Bundle work?',
    answer:
      'Combine any eligible regional vault with its matching Global Access vault for 20% off, in one checkout with one renewal date. The discount applies while both stay active; cancelling either removes it.',
  },
  {
    question: 'Do I pay to apply?',
    answer:
      'No. You never pay an employer or recruiter. Your subscription pays for access to opportunity information.',
  },
  {
    question: 'Can I preview opportunities first?',
    answer:
      'Review the Free Preview and the country directory before subscribing, and subscribe only if what you see is relevant to you.',
  },
  {
    question: 'Are there refunds?',
    answer:
      'Access is digital and immediate, so subscriptions are non-refundable. You confirm this before paying.',
  },
];

function FaqItem({
  index,
  question,
  answer,
}: {
  index: number;
  question: string;
  answer: string;
}) {
  const [open, setOpen] = useState(index === 0);
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className={`mb-3 rounded-2xl border transition-all duration-200 ${
        open
          ? 'border-[#D6952F]/60 bg-[#FFFDF8] shadow-md dark:border-[#D6952F]/50 dark:bg-[#102645]'
          : 'border-[#E9E5DC] bg-white shadow-xs hover:border-[#D6952F]/40 dark:border-[#1E3557] dark:bg-[#0E2340]'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 sm:px-5 sm:py-4 text-left cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold transition-colors ${
              open
                ? 'bg-[#D6952F] text-[#061B36]'
                : 'bg-[#FAF8F5] text-[#5B6479] dark:bg-[#08172E] dark:text-slate-400'
            }`}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="text-[0.95rem] font-bold text-[#061B36] sm:text-[1rem] dark:text-white">
            {question}
          </span>
        </div>
        <span
          aria-hidden="true"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-transform duration-200 select-none ${
            open
              ? 'rotate-45 border-[#D6952F] bg-[#D6952F]/15 text-[#9C6424] dark:text-[#F0C27B]'
              : 'border-[#E9E5DC] text-[#D6952F] dark:border-white/15'
          }`}
        >
          +
        </span>
      </button>
      <div
        className="overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out"
        style={{
          maxHeight: open ? `${contentRef.current?.scrollHeight ?? 320}px` : '0px',
          opacity: open ? 1 : 0,
        }}
      >
        <div
          ref={contentRef}
          className="px-5 pb-4 pl-[3.75rem] text-[0.92rem] leading-[1.6] text-[#5B6479] dark:text-slate-300"
        >
          {answer}
        </div>
      </div>
    </div>
  );
}

export interface FaqSectionProps {
  items?: FaqItemData[];
  title?: string;
  eyebrow?: string;
}

export default function FaqSection({
  items = REDESIGN_FAQS,
  title = 'Questions, answered',
  eyebrow = 'FAQs',
}: FaqSectionProps) {
  const [query, setQuery] = useState('');

  const filteredItems = items.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
    );
  });

  return (
    <section id="faq" className="border-t border-line bg-[#FCFBF7] py-16 sm:py-24 dark:bg-[#07162B]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Sticky Column: Intro + Quick Search + Contact Desk */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <ScrollReveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D6952F]/35 bg-[#D6952F]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#9C6424] dark:text-[#F0C27B]">
                {eyebrow}
              </span>
              <h2 className="mt-3 text-3xl font-bold leading-[1.15] tracking-tight text-[#061B36] sm:text-4xl dark:text-white">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5B6479] dark:text-slate-300">
                Everything you need to know about vault access, international billing, bundles, and direct hiring outreach.
              </p>

              {/* Quick FAQ Search */}
              <div className="mt-5 relative">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search questions (e.g. bundle, billing, vaults)..."
                  className="w-full rounded-xl border border-[#E9E5DC] bg-white px-4 py-2.5 text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] shadow-xs focus:border-[#D6952F] focus:outline-none focus:ring-2 focus:ring-[#D6952F]/20 dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#D6952F] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Support CTA Card */}
              <div className="mt-6 rounded-2xl border border-[#D6952F]/30 bg-gradient-to-br from-[#061B36] to-[#0D274D] p-5 text-white shadow-md">
                <p className="text-xs font-bold uppercase tracking-wider text-[#F0C27B]">
                  Need Personal Guidance?
                </p>
                <p className="mt-1.5 text-sm font-semibold text-white">
                  Our candidate relations desk is ready to help you pick the right vault.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#D6952F] px-4 py-2 text-xs font-bold text-[#061B36] transition hover:bg-[#E3A944]"
                  >
                    Contact Support →
                  </Link>
                  <Link
                    href="/faq"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    Full FAQ Directory
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Interactive Accordion */}
          <div className="lg:col-span-7">
            {filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-[#E9E5DC] bg-white p-8 text-center text-sm text-[#5B6479] dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-slate-300">
                No FAQs match &ldquo;{query}&rdquo;. Try another keyword or reach out to our support desk.
              </div>
            ) : (
              filteredItems.map((item, idx) => (
                <ScrollReveal key={item.id ?? item.question} delay={Math.min(idx * 45, 270)}>
                  <FaqItem index={idx} question={item.question} answer={item.answer} />
                </ScrollReveal>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
