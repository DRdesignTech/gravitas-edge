'use client';

import Link from 'next/link';
import { BRAND_LOGO_SRC } from '@/lib/brand';
import {
  HiArrowRight,
  HiCheckBadge,
  HiEnvelope,
  HiLockClosed,
  HiShieldCheck,
} from 'react-icons/hi2';

const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbCb0FrAe5VxQRICTf2K';

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 004.74 1.21c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.83 9.83 0 0012.04 2zm0 18.15a8.2 8.2 0 01-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.21 8.21 0 01-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 012.41 5.83c0 4.54-3.69 8.23-8.23 8.23zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29z" />
    </svg>
  );
}

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  );
}

export default function RecruiterFooter() {
  const year = new Date().getFullYear();

  return (
    <footer
      id="recruiter-footer"
      className="bg-[#061B36] text-[#AEB9D6] pt-14 pb-6 text-[0.86rem] leading-[1.55] font-sans border-t border-[#1E3557]"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {/* Naukri-Style 5-Column Recruiter Footer Matrix */}
        <div className="grid grid-cols-1 gap-8 min-[560px]:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1.15fr]">
          {/* Col 1: Brand Identity, Office & Employer Socials */}
          <div className="min-w-0 min-[560px]:max-lg:col-span-2">
            <div className="inline-flex items-center gap-2.5 rounded-[14px] bg-white px-3 py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_LOGO_SRC}
                alt="Gravitas Edge Consulting"
                className="h-11 w-auto block"
              />
            </div>
            <p className="mt-3 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-[#F0C27B]">
              RECRUITER &amp; EMPLOYER SUITE
            </p>
            <p className="mt-1.5 text-[0.84rem] text-[#CBD5E1]">
              Direct executive talent intelligence connecting corporate hiring desks and search
              partners with pre-segmented Opportunity Vault subscribers worldwide.
            </p>
            <p className="mt-3 text-[0.82rem] text-[#9FB0CC]">
              704, Mount Sea View Co-operative Housing Society Ltd., J.P. Road, Versova, Andheri
              (West), Mumbai 400061
            </p>

            {/* Social Strip */}
            <div className="mt-4 flex items-center gap-2 flex-nowrap">
              <a
                href={WHATSAPP_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[36px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-3.5 text-xs font-semibold text-[#F0C27B] hover:border-[#F0C27B] hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 no-underline"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 fill-current" />
                <span>WhatsApp Updates</span>
              </a>
              <a
                href="https://www.instagram.com/gravitasedgeconsulting"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Gravitas Edge on Instagram"
                className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-[#F0C27B] hover:border-[#F0C27B] hover:bg-white/[0.08] transition-colors shrink-0"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href="https://www.linkedin.com/company/gravitas-edge-consultant/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Gravitas Edge on LinkedIn"
                className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-[#F0C27B] hover:border-[#F0C27B] hover:bg-white/[0.08] transition-colors shrink-0"
              >
                <LinkedInIcon className="h-4 w-4 fill-current" />
              </a>
            </div>
          </div>

          {/* Col 2: Recruiter Solutions (Naukri Reference) */}
          <div className="min-w-0">
            <h4 className="mb-3 text-sm font-bold text-white">Hiring Solutions</h4>
            <ul className="space-y-2 text-[0.84rem]">
              <li>
                <Link
                  href="/recruiter#recruiter-offers"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  What We Offer
                </Link>
              </li>
              <li>
                <Link
                  href="/recruiter#recruiter-countries"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Countries We Cover
                </Link>
              </li>
              <li>
                <Link
                  href="/recruiter#recruiter-no-subscription"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Free Posting (No Subscription)
                </Link>
              </li>
              <li>
                <Link
                  href="/recruiter#recruiter-workflow"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  How Job Posting Works
                </Link>
              </li>
              <li>
                <Link
                  href="/recruitment-vendor"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  RVA Tenders &amp; Empanelment
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Information & Onboarding */}
          <div className="min-w-0">
            <h4 className="mb-3 text-sm font-bold text-white">Employer Guide</h4>
            <ul className="space-y-2 text-[0.84rem]">
              <li>
                <Link
                  href="/recruiter#recruiter-no-subscription"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Zero-Subscription Promise
                </Link>
              </li>
              <li>
                <Link
                  href="/recruiter#recruiter-workflow"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  3-Step Posting Flow
                </Link>
              </li>
              <li>
                <Link
                  href="/recruiter#recruiter-faqs"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Recruiter FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Contact Support Desk
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Compliance */}
          <div className="min-w-0">
            <h4 className="mb-3 text-sm font-bold text-white">Legal &amp; Governance</h4>
            <ul className="space-y-2 text-[0.84rem]">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/candidate-resume-notice"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Candidate Resume Notice
                </Link>
              </li>
              <li>
                <Link
                  href="/refund-policy"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Refund &amp; Billing Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="text-[#AEB9D6] hover:text-white transition-colors no-underline"
                >
                  Platform Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Naukri-Style Employer Sales Support + Jobseeker Switch Card */}
          <div className="min-w-0 min-[560px]:max-lg:col-span-2">
            <div className="rounded-2xl border border-[#D6952F]/35 bg-[#0A2242] p-4 shadow-md space-y-3.5">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#F0C27B]">
                  Employer Sales Desk
                </p>
                <a
                  href="mailto:enquiry@gravitasedgeconsulting.com?subject=Employer%20Access%20Enquiry"
                  className="mt-1.5 flex items-center gap-2 text-xs font-bold text-white hover:text-[#F0C27B] transition-colors no-underline break-all"
                >
                  <HiEnvelope className="h-4 w-4 shrink-0 text-[#F0C27B]" />
                  <span>enquiry@gravitasedgeconsulting.com</span>
                </a>
                <p className="mt-1 text-[11px] text-[#9FB0CC]">
                  Mon–Sat · Corporate &amp; Search Partner Onboarding
                </p>
              </div>

              <div className="border-t border-white/10 pt-3">
                <p className="text-[11px] font-semibold text-slate-300">Are you a Candidate?</p>
                <Link
                  href="/"
                  className="mt-1.5 inline-flex w-full items-center justify-between rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-[#F0C27B] transition hover:bg-white/15 no-underline"
                >
                  <span>Browse Candidate Vaults</span>
                  <HiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Badges & Copyright */}
        <div className="mt-10 border-t border-white/10 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9FB0CC]">
          <span>
            © {year} Gravitas Edge Consulting · Recruiter &amp; Employer Suite. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
