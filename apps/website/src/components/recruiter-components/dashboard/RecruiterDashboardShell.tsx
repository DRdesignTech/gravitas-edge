'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  HiArrowRight,
  HiArrowRightOnRectangle,
  HiBars3,
  HiBell,
  HiBolt,
  HiBriefcase,
  HiBuildingOffice2,
  HiDocumentText,
  HiGlobeAlt,
  HiHome,
  HiMagnifyingGlass,
  HiPencilSquare,
  HiPlusCircle,
  HiSparkles,
  HiXMark,
} from 'react-icons/hi2';
import { useAuth } from '@/lib/auth';
import { BRAND_LOGO_SRC } from '@/lib/brand';
import HeaderCurrencyControl from '@/components/currency/HeaderCurrencyControl';
import { useRecruiterDashboard } from './recruiter-dashboard-context';

function getInitials(name?: string | null, email?: string | null): string {
  const clean = (name || '').trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || clean[0].toUpperCase();
  }
  return (email?.trim()[0] || 'R').toUpperCase();
}

export function RecruiterDashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { profile, jobs } = useRecruiterDashboard();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const [activeProfileSection, setActiveProfileSection] = useState('company-identity');

  const isDashboardHome = pathname === '/recruiter/dashboard';
  const isPostJob = pathname.startsWith('/recruiter/dashboard/post-job');
  const isJobList = pathname.startsWith('/recruiter/dashboard/jobs');
  const isCompanyProfile = pathname.startsWith('/recruiter/dashboard/profile');

  const activeJobsCount = jobs.filter((j) => j.status === 'ACTIVE').length;

  const profileSectionTabs = [
    { id: 'company-identity', label: 'Company Details', icon: HiBuildingOffice2 },
    { id: 'recruiter-contact', label: 'Recruiter Contact', icon: HiPencilSquare },
    { id: 'office-location', label: 'Address & Website', icon: HiGlobeAlt },
    { id: 'about-hiring', label: 'About & Vaults', icon: HiBolt },
  ];

  const handleProfileSectionClick = (sectionId: string) => {
    setActiveProfileSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false);
        setMobileSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerSearch.trim();
    router.push(q ? `/recruiter/dashboard/jobs?q=${encodeURIComponent(q)}` : '/recruiter/dashboard/jobs');
    setMobileSearchOpen(false);
  };

  const handleSignOut = () => {
    setMobileNavOpen(false);
    if (user) {
      void logout();
    } else {
      router.push('/recruiter/landing');
    }
  };

  const displayName = profile.contactName || profile.companyName || user?.email || 'Recruiter';
  const initials = getInitials(displayName, profile.workEmail || user?.email);

  const sidebarItems: Array<{
    label: string;
    href: string;
    icon: typeof HiHome;
    active: boolean;
    badge?: number;
  }> = [
    {
      label: 'Dashboard',
      href: '/recruiter/dashboard',
      icon: HiHome,
      active: isDashboardHome,
    },
    {
      label: 'Post Jobs',
      href: '/recruiter/dashboard/post-job',
      icon: HiPlusCircle,
      active: isPostJob,
    },
    {
      label: 'Job List',
      href: '/recruiter/dashboard/jobs',
      icon: HiBriefcase,
      badge: activeJobsCount > 0 ? activeJobsCount : undefined, 
      active: isJobList,
    },
    {
      label: 'Company Profile',
      href: '/recruiter/dashboard/profile',
      icon: HiBuildingOffice2,
      active: isCompanyProfile,
    },
  ];

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-[#06152B] text-white">
      <div>
        {/* Brand Logo Header */}
        <div className="flex items-center justify-between px-4 py-4">
          <Link href="/recruiter/landing" className="flex items-center gap-2.5 no-underline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND_LOGO_SRC}
              alt="Gravitas Edge Consulting"
              className="h-10 w-40 rounded-lg object-contain bg-white"
            />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          >
            <HiXMark className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1 px-3" aria-label="Recruiter dashboard navigation">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all no-underline ${
                  item.active
                    ? 'bg-gradient-to-r from-[#D6952F]/25 to-[#D6952F]/5 text-[#F0C27B] border border-[#D6952F]/35 shadow-xs'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      item.active ? 'text-[#F0C27B]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="rounded-full bg-[#D6952F] px-2 py-0.5 text-[10px] font-extrabold text-[#061B36]">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Recruiter Highlight Card */}
      <div className="p-3.5">
        <div className="relative overflow-hidden rounded-2xl border border-[#D6952F]/40 bg-[#08172E] p-4 text-center shadow-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: "url('/images/vault_executive.jpg')" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06152B]/95 via-[#08172E]/75 to-[#0B2243]/55"
          />

          <div className="relative z-10">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl border border-[#F0C27B]/25 bg-[#D6952F]/20 text-[#F0C27B] backdrop-blur-xs">
              <HiSparkles className="h-5 w-5" />
            </div>
            <p className="mt-2.5 text-sm font-bold text-white">0% Commission Hiring</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-200">
              Publish open jobs straight into 6 segmented talent vaults.
            </p>
            <Link
              href="/recruiter/dashboard/post-job"
              onClick={() => setMobileNavOpen(false)}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#E5A944] px-3 py-2 text-xs font-extrabold text-[#061B36] shadow-sm transition hover:from-[#E5A944] hover:to-[#F0C27B] no-underline"
            >
              <span>Post a Job</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <HiArrowRightOnRectangle className="h-4 w-4 text-[#F0C27B]" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#F5F7FA] dark:bg-[#051021]">
      <div className="flex min-h-screen w-full">
        {/* Desktop Persistent Dark Navy Sidebar */}
        <aside className="hidden lg:block w-[232px] shrink-0 border-r border-[#0E2340]">
          <div className="sticky top-0 h-screen">
            <SidebarContent />
          </div>
        </aside>

        {/* Mobile Slide-Over Sidebar */}
        <div
          aria-hidden={!mobileNavOpen}
          className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
            mobileNavOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div
            className="fixed inset-0 bg-[#061B36]/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <div
            className={`fixed top-0 bottom-0 z-10 w-[260px] max-w-[82vw] h-full shadow-2xl transition-[left] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
              mobileNavOpen ? 'left-0' : '-left-full'
            }`}
          >
            <SidebarContent />
          </div>
        </div>

        {/* Right Workspace Frame */}
        <div className="min-w-0 flex-1 flex flex-col">
          {/* Top Horizontal Header */}
          <header className="sticky top-0 z-30 border-b border-[#E9E5DC] bg-white/95 backdrop-blur-md px-3 sm:px-6 dark:border-[#1E3557] dark:bg-[#0B1D36]/95 transition-all duration-200">
            <div className="flex h-14 items-center justify-between gap-2 sm:gap-4">
              {/* Left: Mobile Logo + Search / Profile Section Tabs */}
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3.5">
                <Link
                  href="/recruiter/dashboard"
                  aria-label="Gravitas Edge Recruiter Dashboard"
                  className="inline-flex shrink-0 items-center lg:hidden no-underline"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={BRAND_LOGO_SRC}
                    alt="Gravitas Edge Consulting"
                    className="h-8 sm:h-9 w-auto rounded-lg bg-white px-1.5 py-0.5 object-contain shadow-2xs"
                  />
                </Link>

                {!mobileSearchOpen && (
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen(true)}
                    aria-expanded={false}
                    aria-label="Open posted job search"
                    className="flex md:hidden min-w-0 flex-1 max-w-[190px] sm:max-w-[260px] h-9 py-1.5 items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] px-2.5 text-left hover:border-[#D6952F] transition cursor-pointer dark:border-[#1E3557] dark:bg-[#08172E]"
                  >
                    <HiMagnifyingGlass className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                    <span className="truncate text-[11px] sm:text-xs font-medium text-[#64748B] dark:text-slate-300">
                      {headerSearch.trim() || 'Search jobs...'}
                    </span>
                  </button>
                )}

                {isCompanyProfile ? (
                  <div className="hidden lg:flex items-center gap-4 overflow-x-auto no-scrollbar">
                    {profileSectionTabs.map((tab) => {
                      const TabIcon = tab.icon;
                      const active = activeProfileSection === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => handleProfileSectionClick(tab.id)}
                          className={`inline-flex h-14 shrink-0 items-center gap-1.5 border-b-2 px-0.5 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? 'border-[#D6952F] text-[#B37517] dark:text-[#F0C27B]'
                              : 'border-transparent text-[#5B6479] hover:text-[#061B36] dark:text-slate-300 dark:hover:text-white'
                          }`}
                        >
                          <TabIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <form
                    onSubmit={handleHeaderSearch}
                    className="hidden md:flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-[#F8FAFD] pl-3 pr-1.5 py-1 shadow-2xs focus-within:border-[#D6952F] focus-within:bg-white dark:border-[#1E3557] dark:bg-[#08172E] w-56 lg:w-72 xl:w-80 transition"
                  >
                    <HiMagnifyingGlass className="h-3.5 w-3.5 shrink-0 text-[#8C9AC0]" />
                    <input
                      type="text"
                      value={headerSearch}
                      onChange={(e) => setHeaderSearch(e.target.value)}
                      placeholder="Search your posted jobs..."
                      aria-label="Search posted jobs"
                      className="w-full bg-transparent py-1 text-xs font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
                    />
                    {headerSearch && (
                      <button
                        type="button"
                        onClick={() => setHeaderSearch('')}
                        aria-label="Clear header search"
                        className="text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
                      >
                        <HiXMark className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {headerSearch.trim().length > 0 && (
                      <button
                        type="submit"
                        className="shrink-0 rounded-lg bg-gradient-to-r from-[#D6952F] to-[#C08124] px-2.5 py-1 text-[11px] font-bold text-white transition hover:from-[#E0A33F] hover:to-[#CF8E2E] cursor-pointer"
                      >
                        Search
                      </button>
                    )}
                  </form>
                )}
              </div>

              {/* Right Utilities + Mobile Menu Trigger */}
              <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                <HeaderCurrencyControl compact />
                <Link
                  href="/recruiter/dashboard/post-job"
                  title="Post a New Job"
                  aria-label="Post a New Job"
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border transition ${
                    isPostJob
                      ? 'border-[#D6952F] bg-[#FFF9EC] text-[#B37517] dark:bg-[#152943] dark:text-[#F0C27B]'
                      : 'border-[#E9E5DC] text-[#5B6479] hover:border-[#D6952F] hover:text-[#061B36] dark:border-[#1E3557] dark:text-slate-300'
                  }`}
                >
                  <HiDocumentText className="h-4 w-4" />
                </Link>

                <Link
                  href="/recruiter/dashboard/jobs"
                  title="Posted Job List"
                  aria-label="Posted Job List"
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border transition ${
                    isJobList
                      ? 'border-[#D6952F] bg-[#FFF9EC] text-[#B37517] dark:bg-[#152943] dark:text-[#F0C27B]'
                      : 'border-[#E9E5DC] text-[#5B6479] hover:border-[#D6952F] hover:text-[#061B36] dark:border-[#1E3557] dark:text-slate-300'
                  }`}
                >
                  <HiBell className="h-4 w-4" />
                  {activeJobsCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
                </Link>

                <Link
                  href="/recruiter/dashboard/profile"
                  className="flex items-center gap-2 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] p-0.5 sm:py-1 sm:pl-1 sm:pr-3 transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] no-underline"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#061B36] text-[11px] font-bold text-[#F0C27B]">
                    {initials}
                  </span>
                  <span className="hidden sm:inline max-w-[140px] truncate text-xs font-bold text-[#061B36] dark:text-white">
                    {displayName}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open recruiter dashboard menu"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E9E5DC] text-[#061B36] hover:bg-slate-50 lg:hidden dark:border-[#1E3557] dark:text-white cursor-pointer"
                >
                  <HiBars3 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile Expanded Search Bar */}
            {mobileSearchOpen && (
              <div className="md:hidden border-t border-[#E9E5DC]/80 py-2.5 dark:border-[#1E3557]/80">
                <form
                  onSubmit={handleHeaderSearch}
                  className="flex w-full items-center gap-2 rounded-xl border border-[#D6952F]/60 bg-[#F8FAFD] pl-3 pr-1.5 py-1.5 shadow-2xs focus-within:border-[#D6952F] focus-within:bg-white dark:border-[#1E3557] dark:bg-[#08172E]"
                >
                  <HiMagnifyingGlass className="h-4 w-4 shrink-0 text-[#8C9AC0]" />
                  <input
                    ref={mobileSearchInputRef}
                    type="text"
                    value={headerSearch}
                    onChange={(e) => setHeaderSearch(e.target.value)}
                    placeholder="Search posted jobs by role, location, vault..."
                    aria-label="Search posted jobs"
                    className="w-full min-w-0 bg-transparent py-0.5 text-base sm:text-sm font-medium text-[#061B36] placeholder-[#8C9AC0] focus:outline-none dark:text-white"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-lg bg-gradient-to-r from-[#D6952F] to-[#C08124] px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:from-[#E0A33F] hover:to-[#CF8E2E] cursor-pointer"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen(false)}
                    aria-label="Close search bar"
                    className="shrink-0 rounded-lg p-1.5 text-[#64748B] hover:bg-slate-200/60 hover:text-[#061B36] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
                  >
                    <HiXMark className="h-4 w-4" />
                  </button>
                </form>
              </div>
            )}

            {/* Mobile Company Profile Section Tabs */}
            {isCompanyProfile && (
              <div className="flex lg:hidden items-center gap-4 overflow-x-auto no-scrollbar border-t border-[#E9E5DC]/70 dark:border-[#1E3557]/70">
                {profileSectionTabs.map((tab) => {
                  const TabIcon = tab.icon;
                  const active = activeProfileSection === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleProfileSectionClick(tab.id)}
                      className={`inline-flex h-10 shrink-0 items-center gap-1.5 border-b-2 px-0.5 text-[11px] font-semibold transition cursor-pointer ${
                        active
                          ? 'border-[#D6952F] text-[#B37517] dark:text-[#F0C27B]'
                          : 'border-transparent text-[#5B6479] hover:text-[#061B36] dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      <TabIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </header>

          {/* Page Content */}
          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
