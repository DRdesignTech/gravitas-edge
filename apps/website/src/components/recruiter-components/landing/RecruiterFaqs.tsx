'use client';

import Link from 'next/link';
import { useState } from 'react';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import {
  HiArrowRight,
  HiChevronDown,
  HiEnvelope,
  HiQuestionMarkCircle,
} from 'react-icons/hi2';

const FAQS = [
  {
    q: 'Is posting jobs really free with no subscription needed?',
    a: 'Yes. Verified employers and recruiters never pay a subscription fee, listing charge, or placement commission. Candidates pay for vault access, keeping job posting free for hiring teams.',
  },
  {
    q: 'How do candidates receive notifications for new jobs?',
    a: 'Every role posted under an Opportunity Vault triggers email notifications to users actively subscribed to that vault, driving fast, relevant outreach.',
  },
  {
    q: 'How do candidates apply to our posted roles?',
    a: 'You can provide a corporate recruiting email or direct ATS application URL. Candidates reach your desk directly without middleman delays.',
  },
  {
    q: 'Can we post confidential or replacement leadership roles?',
    a: 'Yes. Company identity and direct contact information stay masked from unsubscribed visitors and are revealed only to verified subscribers in the target vault.',
  },
  {
    q: 'How long does employer verification take before jobs go live?',
    a: 'Corporate domains and verified executive search agencies are typically approved within the same business day so urgent mandates can be published immediately.',
  },
  {
    q: 'Which countries and experience levels can we target?',
    a: 'You can target 6 Opportunity Vaults spanning Early Career (0–5 yrs), Professional (5–10 yrs), Management (10–15 yrs), Leadership, Executive (15+ yrs), and UAE & Global corridors across 24+ countries.',
  },
  {
    q: 'Can multiple recruiters from our company post roles?',
    a: 'Yes. Talent acquisition leads, hiring managers, and regional search partners from your verified organization can collaborate and publish across global desks.',
  },
  {
    q: 'Can recruitment agencies also apply for corporate vendor tenders?',
    a: 'Yes. External staffing and search agencies looking for corporate vendor empanelment and RFP/EOI mandates can explore Recruitment Vendor Access (/recruitment-vendor).',
  },
];

export function RecruiterFaqs() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section
      id="recruiter-faqs"
      className="scroll-mt-24 bg-[#FAF8F5] py-14 sm:py-20 dark:bg-[#051021]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Visual Support Card */}
          <ScrollReveal direction="left" className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#DCE5F2] bg-white shadow-md dark:border-[#1E3557] dark:bg-[#0E2340]">
              <div className="relative h-48 w-full overflow-hidden bg-[#061B36]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/faq_knowledge_hero.jpg"
                  alt="Executive hiring desk advisory office"
                  className="h-full w-full object-cover opacity-85"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#061B36] via-[#061B36]/35 to-transparent"
                />
                <div className="absolute inset-x-5 bottom-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D6952F] px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#061B36]">
                    <HiQuestionMarkCircle className="h-3.5 w-3.5" />
                    Employer Support
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <h2 className="font-sans text-xl sm:text-2xl font-extrabold text-[#061B36] dark:text-white">
                  Frequently Asked Questions
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-[#5B6479] dark:text-slate-300">
                  Ready to publish your first role or need help verifying your corporate recruiting
                  desk? Our team responds within one business day.
                </p>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <a
                    href="mailto:enquiry@gravitasedgeconsulting.com?subject=Recruiter%20Account%20Verification"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#E5AC52] px-4 py-3 text-xs font-extrabold text-[#061B36] shadow-xs transition hover:brightness-105 no-underline"
                  >
                    <HiEnvelope className="h-4 w-4" />
                    <span>Email Hiring Desk</span>
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] px-4 py-3 text-xs font-bold text-[#061B36] transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
                  >
                    <span>Contact Form</span>
                    <HiArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Accordion List */}
          <div className="lg:col-span-7 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.q}
                  className={`rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-[#D6952F] bg-white shadow-sm dark:bg-[#0E2340]'
                      : 'border-[#DCE5F2] bg-white/85 dark:border-[#1E3557] dark:bg-[#0C1E38]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white">
                      {faq.q}
                    </span>
                    <HiChevronDown
                      className={`h-4 w-4 shrink-0 text-[#D6952F] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#EEF2F7] px-5 pb-4 pt-3 text-xs sm:text-[13px] leading-relaxed text-[#5B6479] dark:border-[#1E3557] dark:text-slate-300">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
