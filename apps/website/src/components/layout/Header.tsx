'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/components/theme/ThemeProvider';
import ThemeToggle from '@/components/theme/ThemeToggle';
import HeaderCurrencyControl from '@/components/currency/HeaderCurrencyControl';
import { BRAND_LOGO_SRC } from '@/lib/brand';
import { scrollToAnchor } from '@/lib/scroll';
import AuthModal from '@/components/auth/AuthModal';
import {
  HiArrowRight,
  HiArrowRightOnRectangle,
  HiBars3,
  HiBookmark,
  HiBuildingOffice2,
  HiChevronDown,
  HiCreditCard,
  HiDocumentText,
  HiEnvelope,
  HiEye,
  HiGift,
  HiHome,
  HiLightBulb,
  HiLockClosed,
  HiMoon,
  HiQuestionMarkCircle,
  HiShieldCheck,
  HiSparkles,
  HiSun,
  HiUser,
  HiXMark,
} from 'react-icons/hi2';

interface NavLinkItem {
  href: string;
  label: string;
  key: string;
  icon: typeof HiHome;
}

const navLinks: NavLinkItem[] = [
  { href: '#home', label: 'Home', key: 'home', icon: HiHome },
  // { href: '#how-it-works', label: 'How It Works', key: 'how', icon: HiLightBulb },
  { href: '#free-preview', label: 'Free Preview', key: 'preview', icon: HiEye },
  { href: '#vaults', label: 'Opportunity Vaults', key: 'vaults', icon: HiLockClosed },
  { href: '#bundles', label: 'Bundles', key: 'bundles', icon: HiGift },
  { href: '/recruitment-vendor', label: 'Recruitment Vendor', key: 'vendor', icon: HiBuildingOffice2 },
  { href: '#faq', label: 'FAQ', key: 'faq', icon: HiQuestionMarkCircle },
  // { href: '/contact', label: 'Contact Us', key: 'contact', icon: HiEnvelope },
];

const userMenuLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: HiHome },
  { href: '/dashboard/profile', label: 'My Profile', icon: HiUser },
  { href: '/dashboard/resumes', label: 'Resumes', icon: HiDocumentText },
  { href: '/dashboard/saved-jobs', label: 'Saved Jobs', icon: HiBookmark },
  { href: '/dashboard/subscriptions', label: 'My Subscriptions', icon: HiCreditCard },
  { href: '/dashboard/vaults', label: 'My Vaults', icon: HiShieldCheck },
  { href: '/dashboard/referrals', label: 'Refer & Earn', icon: HiSparkles },
];

function initials(name?: string | null, email?: string) {
  const emailFallback = email ?? '?';
  const src = name?.trim() || emailFallback;
  return src[0].toUpperCase();
}

function getProfileImageUrl(img: string | null | undefined) {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  const base = process.env.NEXT_PUBLIC_API_URL || '';
  return `${base}/storage/${img}`;
}

export default function Header() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const menuRef = useRef<HTMLDivElement>(null);
  const spyLocked = useRef(false);
  const lockedTarget = useRef<string | null>(null);
  const spyUnlockTimer = useRef<number | null>(null);
  const navScrollTimer = useRef<number | null>(null);

  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => setUserMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    logout();
  };

  // Scroll spy — tracks the section currently in view so the active highlight follows scrolling
  useEffect(() => {
    if (pathname !== '/') {
      if (pathname.startsWith('/bundles')) {
        setActiveSection('bundles');
      } else if (pathname.startsWith('/recruitment-vendor')) {
        setActiveSection('vendor');
      } else if (pathname.startsWith('/contact')) {
        setActiveSection('contact');
      } else {
        setActiveSection('');
      }
      return;
    }

    const sectionMapping: { id: string; key: string }[] = [
      { id: 'home', key: 'home' },
      { id: 'how-it-works', key: 'how' },
      { id: 'free-preview', key: 'preview' },
      { id: 'vaults', key: 'vaults' },
      { id: 'bundles', key: 'bundles' },
      { id: 'faq', key: 'faq' },
    ];

    const update = () => {
      if (spyLocked.current) {
        const target = lockedTarget.current ? document.getElementById(lockedTarget.current) : null;
        const top = target ? target.getBoundingClientRect().top : NaN;
        if (!target || (top > 24 && top < 120)) {
          spyLocked.current = false;
        } else {
          return;
        }
      }

      const offset = 90;
      const entries = sectionMapping
        .map(({ id, key }) => {
          const el = document.getElementById(id);
          return el ? { id, key, top: el.getBoundingClientRect().top } : null;
        })
        .filter((e): e is { id: string; key: string; top: number } => e !== null);

      if (!entries.length) return;

      let currentKey = entries[0].key;
      let closest = -Infinity;
      let lowestKey = entries[0].key;
      let lowestTop = -Infinity;

      for (const { key, top } of entries) {
        if (top > lowestTop) {
          lowestTop = top;
          lowestKey = key;
        }
        if (top <= offset && top > closest) {
          closest = top;
          currentKey = key;
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5) {
        currentKey = lowestKey;
      }
      setActiveSection(currentKey);
    };

    const release = () => {
      spyLocked.current = false;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('touchstart', release, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('wheel', release);
      window.removeEventListener('touchstart', release);
    };
  }, [pathname]);

  useEffect(
    () => () => {
      if (spyUnlockTimer.current) window.clearTimeout(spyUnlockTimer.current);
      if (navScrollTimer.current) window.clearTimeout(navScrollTimer.current);
    },
    [],
  );

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleSectionNav = (e: React.MouseEvent, href: string) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    setMobileOpen(false);
    setUserMenuOpen(false);

    const id = href.replace(/^#/, '');
    const matched = navLinks.find((l) => l.href === href);
    if (matched) {
      setActiveSection(matched.key);
    }

    if (pathname !== '/') {
      router.push(`/${href}`);
      return;
    }

    spyLocked.current = true;
    lockedTarget.current = id;
    if (spyUnlockTimer.current) window.clearTimeout(spyUnlockTimer.current);
    spyUnlockTimer.current = window.setTimeout(() => {
      spyLocked.current = false;
    }, 1200);

    if (navScrollTimer.current) window.clearTimeout(navScrollTimer.current);
    navScrollTimer.current = window.setTimeout(() => {
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        scrollToAnchor(id);
      }
      window.history.replaceState(null, '', href);
    }, 10);
  };

  const isActive = (link: NavLinkItem) => {
    if (link.key === 'bundles' && pathname.startsWith('/bundles')) {
      return true;
    }
    if (link.href.startsWith('#')) {
      if (pathname !== '/') return false;
      return activeSection === link.key;
    }
    return pathname === link.href || pathname.startsWith(`${link.href}/`);
  };

  const avatarSrc = getProfileImageUrl(user?.profile?.profileImg);
  const displayName = user?.profile?.fullName?.trim() || 'Executive Member';
  const userInitial = initials(user?.profile?.fullName, user?.email);

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FEFDF9]/95 dark:bg-[#06142A]/95 backdrop-blur-[10px] border-b border-[#E9E5DC] dark:border-[#1E3557]">
        <div className="mx-auto flex h-16 sm:h-[68px] max-w-[1320px] items-center gap-2 sm:gap-[14px] px-3 sm:px-5">
          <Link
            href="/#home"
            onClick={(e) => handleSectionNav(e, '#home')}
            className="flex items-center gap-2.5 sm:gap-[14px] font-extrabold text-[1.05rem] text-[#061B36] dark:text-[#F2F5FA] no-underline cursor-pointer shrink-0 min-w-0"
            aria-label="Gravitas Edge Consulting home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="h-9 sm:h-[42px] w-auto block dark:bg-white rounded-lg dark:px-1.5 dark:py-0.5"
              src={BRAND_LOGO_SRC}
              alt="Gravitas Edge Consulting logo"
              width={143}
              height={46}
            />
            {/* <span className="font-bold text-[1rem] text-[#061B36] dark:text-[#F2F5FA] whitespace-nowrap tracking-[-0.01em] max-[620px]:hidden min-[1121px]:max-[1270px]:hidden">
              Gravitas Edge Consulting
            </span> */}
          </Link>

          {/* Desktop Inline Navigation */}
          <nav
            id="nav"
            aria-label="Primary"
            className="hidden min-[1121px]:flex min-[1121px]:flex-row min-[1121px]:items-center min-[1121px]:gap-[2px] min-[1121px]:ml-auto min-[1121px]:mr-[10px]"
          >
            {navLinks.map((link) => {
              const active = isActive(link);
              return (
                <button
                  key={link.href}
                  type="button"
                  data-nav={link.key}
                  className={`font-sans rounded-[8px] font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer py-[6px] px-[8px] text-[0.77rem] leading-[1.55] ${
                    active
                      ? 'bg-[#FBF0DE] border border-[#E0A85A] text-[#061B36] dark:bg-[#D6952F]/[0.16] dark:border-[#E0A85A] dark:text-[#F6D58A]'
                      : 'bg-transparent border border-transparent text-[#061B36] dark:text-[#F2F5FA] hover:bg-[#D6952F]/[0.08] dark:hover:bg-[#D6952F]/[0.12]'
                  }`}
                  onClick={(e) => {
                    if (link.href.startsWith('#')) {
                      handleSectionNav(e, link.href);
                    } else {
                      router.push(link.href);
                    }
                  }}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Utilities (Desktop & Mobile/Tablet) */}
          <div className="flex items-center gap-2 sm:gap-2.5 ml-auto min-[1121px]:ml-0 shrink-0">
            <HeaderCurrencyControl />
            <ThemeToggle />

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setUserMenuOpen((v) => !v);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  aria-label="Account menu"
                  className="flex h-9 sm:h-auto items-center gap-2 rounded-full border border-[#E9E5DC] dark:border-[#1E3557] bg-white dark:bg-[#0C1E38] p-1 sm:py-1 sm:pl-1.5 sm:pr-3 text-sm font-medium text-[#061B36] dark:text-[#F2F5FA] shadow-2xs hover:border-[#D6952F] transition-colors cursor-pointer"
                >
                  {avatarSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-7 w-7 shrink-0 rounded-full border border-[#D6952F] object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#061B36] dark:bg-[#F0C27B] text-xs font-bold text-[#F0C27B] dark:text-[#061B36] border border-[#D6952F]/40">
                      {userInitial}
                    </span>
                  )}
                  <span className="hidden sm:inline max-w-[125px] truncate text-xs font-semibold">
                    {displayName}
                  </span>
                  <HiChevronDown
                    className={`hidden sm:block h-3.5 w-3.5 shrink-0 text-[#5B6479] dark:text-[#93A3BE] transition-transform duration-200 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-[#E9E5DC] dark:border-[#1E3557] bg-white dark:bg-[#0C1E38] shadow-xl z-50"
                  >
                    <div className="flex items-center gap-3 border-b border-[#E9E5DC] bg-[#FAF8F5] px-4 py-3 dark:border-[#1E3557] dark:bg-[#08172E]">
                      {avatarSrc ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={avatarSrc}
                          alt={displayName}
                          className="h-9 w-9 shrink-0 rounded-full border border-[#D6952F] object-cover"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#061B36] text-xs font-extrabold text-[#F0C27B] border border-[#D6952F]/40">
                          {userInitial}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#061B36] dark:text-white">
                          {displayName}
                        </p>
                        {user.email && (
                          <p className="truncate text-[11px] text-[#5B6479] dark:text-slate-400">
                            {user.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-1.5 space-y-0.5">
                      {userMenuLinks.map((link) => {
                        const Icon = link.icon;
                        const activeRoute =
                          link.href === '/dashboard'
                            ? pathname === '/dashboard'
                            : pathname.startsWith(link.href);
                        return (
                          <Link
                            key={link.href}
                            href={link.href}
                            role="menuitem"
                            onClick={() => setUserMenuOpen(false)}
                            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors no-underline ${
                              activeRoute
                                ? 'bg-[#FFF9EC] text-[#9C6424] dark:bg-[#152943] dark:text-[#F0C27B]'
                                : 'text-[#4A5568] dark:text-slate-300 hover:bg-[#D6952F]/[0.08] hover:text-[#061B36] dark:hover:text-white'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-[#D6952F]" />
                            <span>{link.label}</span>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="border-t border-[#E9E5DC] dark:border-[#1E3557] p-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10 cursor-pointer"
                      >
                        <HiArrowRightOnRectangle className="h-4 w-4 shrink-0" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center justify-center rounded-full bg-[#061B36] hover:bg-[#10243E] dark:bg-[#1D3B66] dark:hover:bg-[#26497C] text-white font-bold text-xs sm:text-[0.85rem] px-3.5 sm:px-[14px] py-2 whitespace-nowrap transition-colors no-underline max-[400px]:hidden cursor-pointer"
              >
                Log In
              </button>
            )}

            <Link
              href="/recruiter/landing"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs sm:text-[0.8rem] font-bold whitespace-nowrap transition-all no-underline shrink-0 ${
                pathname.startsWith('/recruiter')
                  ? 'border-[#D6952F] bg-[#FFF9EC] text-[#9C6424] dark:bg-[#D6952F]/20 dark:text-[#F0C27B]'
                  : 'border-[#D6952F]/60 bg-[#FFF9EC]/75 text-[#061B36] hover:bg-[#D6952F] hover:text-[#061B36] hover:border-[#D6952F] dark:border-[#D6952F]/50 dark:bg-[#0C1E38] dark:text-[#F0C27B] dark:hover:bg-[#D6952F] dark:hover:text-[#061B36]'
              }`}
            >
              <HiBuildingOffice2 className="h-3.5 w-3.5 shrink-0 text-[#C8842D] dark:text-current" />
              <span>An Employer?</span>
            </Link>

            {/* Mobile / Tablet Slide-Over Menu Trigger */}
            <button
              type="button"
              id="burger"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => {
                setUserMenuOpen(false);
                setMobileOpen((v) => !v);
              }}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DCE3EE] bg-white/95 text-[#061B36] shadow-2xs transition hover:border-[#D6952F] min-[1121px]:hidden dark:border-[#1E3557] dark:bg-[#0C1E38] dark:text-[#F2F5FA] cursor-pointer"
            >
              {mobileOpen ? <HiXMark className="h-5 w-5" /> : <HiBars3 className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Left Slide-Over Sidebar Drawer (placed outside <header> so backdrop-blur never clips fixed positioning) */}
      <div
        role="dialog"
        aria-modal={mobileOpen}
        aria-hidden={!mobileOpen}
        aria-label="Site navigation sidebar"
        className={`fixed inset-0 z-50 min-[1121px]:hidden transition-[visibility] duration-300 ${
          mobileOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className={`fixed inset-0 bg-[#061B36]/60 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />

        {/* Slide-Over Panel */}
        <aside
          className={`fixed top-0 bottom-0 left-0 z-10 flex h-full w-[290px] max-w-[85vw] flex-col bg-[#06152B] text-white border-r border-[#1E3557]/80 shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5 shrink-0">
            <Link
              href="/#home"
              onClick={(e) => handleSectionNav(e, '#home')}
              className="flex items-center gap-2 no-underline"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND_LOGO_SRC}
                alt="Gravitas Edge Consulting"
                className="h-9 w-auto rounded-lg bg-white px-2 py-0.5 object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <HiXMark className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-5">
            {/* Authenticated Member Summary Card */}
            {user ? (
              <div className="relative overflow-hidden rounded-2xl border border-[#D6952F]/40 bg-gradient-to-br from-[#0B2243] to-[#08172E] p-3.5 shadow-sm">
                <div className="flex items-center gap-3">
                  {avatarSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={avatarSrc}
                      alt={displayName}
                      className="h-10 w-10 shrink-0 rounded-full border-2 border-[#D6952F] object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D6952F] text-sm font-extrabold text-[#061B36]">
                      {userInitial}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-white">{displayName}</p>
                    {user.email && (
                      <p className="truncate text-[11px] text-slate-300">{user.email}</p>
                    )}
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="mt-3 flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#D6952F] to-[#E5A944] px-3 py-2 text-xs font-extrabold text-[#061B36] shadow-xs transition hover:brightness-105 no-underline"
                >
                  <span>Open Member Dashboard</span>
                  <HiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#D6952F]/35 bg-[#0A1F3D] p-3.5">
                <p className="text-xs font-bold text-white">Executive Member Access</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                  Sign in to access your unlocked vaults, saved roles, and AI profile insights.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D6952F] to-[#E5A944] px-3 py-2 text-xs font-extrabold text-[#061B36] shadow-xs transition hover:brightness-105 cursor-pointer"
                >
                  <span>Sign In / Register</span>
                  <HiArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <Link
              href="/recruiter/landing"
              onClick={() => setMobileOpen(false)}
              className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-bold transition no-underline ${
                pathname.startsWith('/recruiter')
                  ? 'border-[#D6952F] bg-[#D6952F]/20 text-[#F0C27B]'
                  : 'border-[#D6952F]/40 bg-[#0B2243] text-[#F0C27B] hover:bg-[#D6952F]/15'
              }`}
            >
              <span className="flex items-center gap-2">
                <HiBuildingOffice2 className="h-4 w-4 shrink-0" />
                <span>Are you an Employer?</span>
              </span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>

            {/* Quick Workspace Shortcuts (when logged in) */}
            {user && (
              <div>
                <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]/85">
                  Your Workspace
                </p>
                <div className="space-y-1">
                  {userMenuLinks.map((link) => {
                    const Icon = link.icon;
                    const activeRoute =
                      link.href === '/dashboard'
                        ? pathname === '/dashboard'
                        : pathname.startsWith(link.href);
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all no-underline border ${
                          activeRoute
                            ? 'bg-gradient-to-r from-[#D6952F]/25 to-[#D6952F]/5 text-[#F0C27B] border-[#D6952F]/35 shadow-xs'
                            : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            activeRoute ? 'text-[#F0C27B]' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{link.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Explore Platform Links */}
            <div>
              <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Explore Platform
              </p>
              <div className="space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const active = isActive(link);
                  return (
                    <button
                      key={link.href}
                      type="button"
                      onClick={(e) => {
                        if (link.href.startsWith('#')) {
                          handleSectionNav(e, link.href);
                        } else {
                          setMobileOpen(false);
                          router.push(link.href);
                        }
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all cursor-pointer border ${
                        active
                          ? 'bg-gradient-to-r from-[#D6952F]/25 to-[#D6952F]/5 text-[#F0C27B] border-[#D6952F]/35 shadow-xs'
                          : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#F0C27B]' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{link.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sticky Sidebar Footer */}
          <div className="shrink-0 border-t border-white/10 bg-[#051124] p-3.5 space-y-2.5">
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

            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 hover:text-white cursor-pointer"
              >
                <HiArrowRightOnRectangle className="h-4 w-4 shrink-0" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </aside>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode="signin"
      />
    </>
  );
}
