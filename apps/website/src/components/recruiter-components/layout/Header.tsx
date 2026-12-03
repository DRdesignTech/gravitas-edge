'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { BRAND_LOGO_SRC } from '@/lib/brand';
import { useTheme } from '@/components/theme/ThemeProvider';
import ThemeToggle from '@/components/theme/ThemeToggle';
import {
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiBars3,
  HiBellAlert,
  HiBriefcase,
  HiBuildingOffice2,
  HiChevronDown,
  HiCpuChip,
  HiEnvelope,
  HiGlobeAlt,
  HiMoon,
  HiShieldCheck,
  HiSparkles,
  HiSun,
  HiXMark,
} from 'react-icons/hi2';

const OFFERING_ITEMS = [
  {
    title: 'Targeted Talent Vaults',
    desc: 'Publish into 6 segmented seniority & regional candidate vaults.',
    href: '#recruiter-offers',
    icon: HiShieldCheck,
  },
  {
    title: 'Automated Email Alerts',
    desc: 'Notify active vault subscribers automatically when a role goes live.',
    href: '#recruiter-workflow',
    icon: HiBellAlert,
  },
  {
    title: 'Free Posting · No Subscription',
    desc: 'Post unlimited roles with 0% commission and no employer plan.',
    href: '#recruiter-no-subscription',
    icon: HiCpuChip,
  },
  {
    title: 'RVA Agency Empanelment',
    desc: 'Explore corporate RFP, EOI, and staffing partner tender mandates.',
    href: '/recruitment-vendor',
    icon: HiBuildingOffice2,
  },
];

const SECTION_LINKS = [
  { label: 'What We Offer', target: 'recruiter-offers' },
  { label: 'How It Works', target: 'recruiter-workflow' },
  { label: 'No Subscription', target: 'recruiter-no-subscription' },
  { label: 'Countries', target: 'recruiter-countries' },
  { label: 'FAQs', target: 'recruiter-faqs' },
];

export default function RecruiterHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [offeringsOpen, setOfferingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileOfferingsOpen, setMobileOfferingsOpen] = useState(true);
  const offeringsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOfferingsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (offeringsRef.current && !offeringsRef.current.contains(e.target as Node)) {
        setOfferingsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOfferingsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const navigateTarget = (target: string) => {
    setOfferingsOpen(false);
    setMobileOpen(false);

    if (target.startsWith('/')) {
      router.push(target);
      return;
    }

    const sectionId = target.replace(/^#/, '');
    const el = typeof document !== 'undefined' ? document.getElementById(sectionId) : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      router.push(`/recruiter#${sectionId}`);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E9E5DC] bg-[#FEFDF9]/95 backdrop-blur-[10px] dark:border-[#1E3557] dark:bg-[#06142A]/95">
        <div className="mx-auto flex h-16 sm:h-[70px] max-w-[1320px] items-center justify-between gap-3 px-3 sm:px-5">
          {/* Left Zone: Brand Logo + Recruiter Badge + Desktop Nav */}
          <div className="flex items-center gap-4 xl:gap-6 min-w-0">
            <Link
              href="/recruiter"
              className="flex items-center gap-2.5 no-underline shrink-0"
              aria-label="Gravitas Edge Recruiter Home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_LOGO_SRC}
                alt="Gravitas Edge Consulting"
                className="h-9 sm:h-[40px] w-auto rounded-lg dark:bg-white dark:px-1.5 dark:py-0.5 block"
              />
            </Link>

            {/* Desktop Primary Navigation (Naukri Recruiter Pattern) */}
            <nav
              aria-label="Recruiter Navigation"
              className="hidden lg:flex items-center gap-1"
            >
              {/* Our Offerings Mega-Dropdown */}
              <div className="relative" ref={offeringsRef}>
                <button
                  type="button"
                  onClick={() => setOfferingsOpen((v) => !v)}
                  aria-expanded={offeringsOpen}
                  aria-haspopup="menu"
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs xl:text-[13px] font-semibold transition cursor-pointer whitespace-nowrap ${
                    offeringsOpen
                      ? 'bg-[#FFF9EC] text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                      : 'text-[#061B36] hover:bg-[#D6952F]/[0.08] dark:text-[#F2F5FA]'
                  }`}
                >
                  <span>Our Offerings</span>
                  <HiChevronDown
                    className={`h-3.5 w-3.5 text-[#D6952F] transition-transform duration-200 ${
                      offeringsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {offeringsOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full mt-2 w-[420px] rounded-2xl border border-[#DCE5F2] bg-white p-2 shadow-2xl dark:border-[#1E3557] dark:bg-[#0C1E38] z-50"
                  >
                    <div className="px-3 py-2 border-b border-[#EEF2F7] dark:border-[#1E3557] mb-1.5 flex items-center justify-between">
                      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#9C6424] dark:text-[#F0C27B]">
                        Hiring &amp; Talent Intelligence Suite
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        0% Commission
                      </span>
                    </div>
                    <div className="space-y-1">
                      {OFFERING_ITEMS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.title}
                            type="button"
                            role="menuitem"
                            onClick={() => navigateTarget(item.href)}
                            className="flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition hover:bg-[#F8FAFD] dark:hover:bg-[#13294A] cursor-pointer"
                          >
                            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#061B36] text-[#F0C27B]">
                              <Icon className="h-4 w-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#061B36] dark:text-white">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-[11px] leading-snug text-[#5B6479] dark:text-slate-400">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {SECTION_LINKS.map((link) => (
                <button
                  key={link.target}
                  type="button"
                  onClick={() => navigateTarget(link.target)}
                  className="rounded-lg px-3 py-2 text-xs xl:text-[13px] font-semibold text-[#061B36] transition hover:bg-[#D6952F]/[0.08] hover:text-[#9C6424] dark:text-[#F2F5FA] dark:hover:text-[#F0C27B] cursor-pointer whitespace-nowrap"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Right Zone: Sales Desk, Jobseeker Switch, Theme Toggle & Employer CTAs */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">

            <ThemeToggle />

            {/* Switch back to Candidate / Jobseeker Portal (Naukri pattern) */}
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#DCE3EE] bg-white px-3 py-2 text-xs font-bold text-[#061B36] transition hover:border-[#D6952F] hover:bg-[#FFF9EC] dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-slate-200 dark:hover:border-[#D6952F] no-underline whitespace-nowrap"
            >
              <span>For Candidates</span>
              <HiArrowTopRightOnSquare className="h-3.5 w-3.5 text-[#D6952F]" />
            </Link>

            <button
              type="button"
              onClick={() => navigateTarget('recruiter-workflow')}
              className="hidden min-[440px]:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D6952F] to-[#E5AC52] px-3.5 sm:px-4 py-2 text-xs font-extrabold text-[#061B36] shadow-xs transition hover:brightness-105 cursor-pointer whitespace-nowrap"
            >
              <HiSparkles className="h-3.5 w-3.5" />
              <span>Post Job Free</span>
            </button>

            {/* Mobile Hamburger Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close recruiter menu' : 'Open recruiter menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE3EE] bg-white text-[#061B36] shadow-2xs transition hover:border-[#D6952F] lg:hidden dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-white cursor-pointer"
            >
              {mobileOpen ? <HiXMark className="h-5 w-5" /> : <HiBars3 className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Left Slide-Over Recruiter Sidebar (outside <header> backdrop-blur) */}
      <div
        role="dialog"
        aria-modal={mobileOpen}
        aria-hidden={!mobileOpen}
        aria-label="Recruiter navigation sidebar"
        className={`fixed inset-0 z-50 lg:hidden transition-[visibility] duration-300 ${
          mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          className={`fixed inset-0 bg-[#061B36]/60 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />

        <aside
          className={`fixed top-0 bottom-0 left-0 z-10 flex h-full w-[290px] max-w-[85vw] flex-col bg-[#06152B] text-white border-r border-[#1E3557]/80 shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 shrink-0">
            <Link
              href="/recruiter"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 no-underline"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_LOGO_SRC}
                alt="Gravitas Edge Consulting"
                className="h-8 w-auto rounded-lg bg-white px-2 py-0.5 object-contain"
              />
              <span className="rounded-full bg-[#D6952F]/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#F0C27B] border border-[#D6952F]/40">
                Recruiter
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close recruiter sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <HiXMark className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-5">
            {/* Quick Action Hero Card */}
            <div className="rounded-2xl border border-[#D6952F]/40 bg-gradient-to-br from-[#0B2243] to-[#08172E] p-3.5">
              <p className="text-xs font-extrabold text-white">Hiring &amp; Search Desk</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                Post roles free into segmented Opportunity Vaults with no subscription needed.
              </p>
              <button
                type="button"
                onClick={() => navigateTarget('recruiter-workflow')}
                className="mt-3 inline-flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#D6952F] to-[#E5A944] px-3 py-2 text-xs font-extrabold text-[#061B36] cursor-pointer"
              >
                <span>Start Posting Free</span>
                <HiArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Our Offerings Accordion */}
            <div>
              <button
                type="button"
                onClick={() => setMobileOfferingsOpen((v) => !v)}
                className="flex w-full items-center justify-between px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B] cursor-pointer"
              >
                <span>Our Offerings</span>
                <HiChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    mobileOfferingsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileOfferingsOpen && (
                <div className="mt-1.5 space-y-1">
                  {OFFERING_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => navigateTarget(item.href)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-200 transition hover:bg-white/[0.07] cursor-pointer"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#F0C27B]" />
                        <span className="truncate">{item.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Page Navigation */}
            <div>
              <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Explore Suite
              </p>
              <div className="space-y-1">
                {SECTION_LINKS.map((link) => (
                  <button
                    key={link.target}
                    type="button"
                    onClick={() => navigateTarget(link.target)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-slate-300 transition hover:bg-white/[0.07] hover:text-white cursor-pointer"
                  >
                    <span>{link.label}</span>
                    <HiArrowRight className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>

            {/* Jobseeker Portal Switch */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                Looking for Jobs?
              </p>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-between text-xs font-bold text-[#F0C27B] no-underline"
              >
                <span className="flex items-center gap-1.5">
                  <HiGlobeAlt className="h-4 w-4" />
                  <span>Go to Candidate Portal</span>
                </span>
                <HiArrowTopRightOnSquare className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Sticky Sidebar Footer */}
          <div className="shrink-0 border-t border-white/10 bg-[#051124] p-3.5 space-y-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/[0.08] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {theme === 'dark' ? (
                  <HiSun className="h-4 w-4 text-[#F0C27B]" />
                ) : (
                  <HiMoon className="h-4 w-4 text-[#F0C27B]" />
                )}
                <span>Appearance</span>
              </span>
              <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
                {theme === 'dark' ? 'Dark' : 'Light'}
              </span>
            </button>
            <a
              href="mailto:enquiry@gravitasedgeconsulting.com?subject=Recruiter%20Desk%20Support"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D6952F]/35 bg-[#D6952F]/10 px-3 py-2 text-xs font-semibold text-[#F0C27B] no-underline"
            >
              <HiEnvelope className="h-4 w-4" />
              <span>Contact Employer Desk</span>
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
