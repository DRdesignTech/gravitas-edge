'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { fetchOpportunity } from '@/lib/services';
import { Opportunity } from '@/lib/types';
import { Button, Card, Skeleton, EmptyState, LockIcon, UnlockIcon } from '@/components/ui';
import CountryFlagIcon from '@/components/ui/CountryFlagIcon';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import { COUNTRY_NAME_TO_CC } from '@/components/marketing/worldMapData';
import {
  PinIcon,
  BriefcaseIcon,
  LayersIcon,
  GlobeIcon,
  BarsIcon,
  SparkleIcon,
} from '@/components/cards';
import {
  formatDate,
  titleCase,
  displayExperience,
  hasExperience,
  isMeaningful,
} from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';
import { canGoBackInApp, useCanGoBack } from '@/lib/navigation';
import { useAuth } from '@/lib/auth';
import {
  canRevealCompanyExperience,
  companyExperienceLockMessage,
  isCompanyWithheld,
  isExperienceWithheld,
} from '@/lib/opportunity-access';
import { OPPORTUNITY_FIELD_LABELS, extractEmail, buildApplyMailto } from '@job-portal/shared';
import {
  HiArrowLeft,
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiBookmark,
  HiCheck,
  HiDocumentDuplicate,
  HiOutlineBookmark,
  HiShare,
} from 'react-icons/hi2';

/* ------------------------------------------------------------------ */
/*  Helpers & Formatting                                              */
/* ------------------------------------------------------------------ */

const COUNTRY_FLAGS: Record<string, string> = {
  'United Arab Emirates': '🇦🇪',
  UAE: '🇦🇪',
  'Saudi Arabia': '🇸🇦',
  Singapore: '🇸🇬',
  'United Kingdom': '🇬🇧',
  UK: '🇬🇧',
  Germany: '🇩🇪',
  Qatar: '🇶🇦',
  Kenya: '🇰🇪',
  Canada: '🇨🇦',
  'United States': '🇺🇸',
  USA: '🇺🇸',
  US: '🇺🇸',
  India: '🇮🇳',
  Australia: '🇦🇺',
  Oman: '🇴🇲',
  Nigeria: '🇳🇬',
};

function formatJobId(id: string): string {
  if (!id) return '';
  if (id.startsWith('GE-')) return id;
  if (id.length <= 10) return id.toUpperCase();
  return `GE-${id.slice(0, 7).toUpperCase()}`;
}

function resolveCountryIso(country?: string | null): string {
  if (!country) return '';
  const lower = country.trim().toLowerCase();
  if (lower === 'remote' || lower.includes('remote')) return 'REMOTE';
  return COUNTRY_NAME_TO_CC[lower] || '';
}

function getSafeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return null;
}

type TextBlock =
  | { type: 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'paragraph'; text: string };

function normalizeAndParseText(raw: string): TextBlock[] {
  const decoded = raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&rsquo;|&#39;/gi, "'")
    .replace(/&ldquo;|&rdquo;|&quot;/gi, '"')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\r\n/g, '\n')
    .replace(/\t+/g, ' ');

  const rawLines = decoded.split('\n').map((l) => l.trim());
  const expandedLines: string[] = [];

  for (const line of rawLines) {
    if (!line) {
      expandedLines.push('');
      continue;
    }
    const bulletMatches = line.match(/[•▪▸]/g);
    if (bulletMatches && bulletMatches.length >= 2) {
      const splitItems = line
        .split(/\s*[•▪▸]\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const item of splitItems) {
        expandedLines.push(`• ${item}`);
      }
    } else {
      expandedLines.push(line);
    }
  }

  const blocks: TextBlock[] = [];
  let paragraphBuf: string[] = [];
  let listBuf: string[] = [];

  const flushParagraph = () => {
    if (paragraphBuf.length > 0) {
      blocks.push({ type: 'paragraph', text: paragraphBuf.join(' ') });
      paragraphBuf = [];
    }
  };

  const flushList = () => {
    if (listBuf.length > 0) {
      blocks.push({ type: 'list', items: listBuf });
      listBuf = [];
    }
  };

  const bulletRe = /^(?:[•\-*▪▸✓✔]|\d+[.)])\s+(.+)$/;

  for (const line of expandedLines) {
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const bulletMatch = line.match(bulletRe);
    if (bulletMatch) {
      flushParagraph();
      listBuf.push(bulletMatch[1].trim());
      continue;
    }

    const isHeading =
      line.length <= 68 &&
      line.endsWith(':') &&
      !line.startsWith('http') &&
      line.split(/\s+/).length <= 8;

    if (isHeading) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'heading', text: line.replace(/:$/, '') });
      continue;
    }

    flushList();
    paragraphBuf.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}

function FormattedOpportunityText({ text }: { text: string }) {
  const blocks = normalizeAndParseText(text);

  return (
    <div className="space-y-3.5 font-sans text-sm leading-[1.7] text-[#334155] dark:text-slate-200">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <h3
              key={`h-${idx}`}
              className="pt-2 first:pt-0 text-sm font-bold tracking-tight text-[#061B36] dark:text-white"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={`l-${idx}`} className="space-y-2">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5 leading-[1.65]">
                  <span
                    aria-hidden="true"
                    className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6952F]"
                  />
                  <span className="min-w-0 break-words">{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={`p-${idx}`} className="break-words leading-[1.7]">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Inline icons (consistent stroke weights)                          */
/* ------------------------------------------------------------------ */

function BuildingIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21"
      />
    </svg>
  );
}

function CurrencyIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function TagIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
    </svg>
  );
}

function FileTextIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
      />
    </svg>
  );
}

function AwardIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0"
      />
    </svg>
  );
}

function SendIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
      />
    </svg>
  );
}

function InfoIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
      />
    </svg>
  );
}

function ShieldCheckIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Presentation components (strictly single-font Poppins system)     */
/* ------------------------------------------------------------------ */

function HeroPill({
  tone,
  children,
}: {
  tone: 'gold' | 'glass' | 'emerald';
  children: React.ReactNode;
}) {
  const tones = {
    gold: 'border-[#F0C27B]/40 bg-[#F0C27B]/15 text-[#F0C27B]',
    emerald: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300',
    glass: 'border-white/15 bg-white/[0.07] text-slate-100',
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs font-semibold leading-none backdrop-blur-md ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

function HeroFact({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 font-sans text-xs sm:text-sm font-medium text-[#D5E0F2]">
      <span className="text-[#F0C27B] shrink-0">{icon}</span>
      <span>{children}</span>
    </span>
  );
}

function ExecutiveSectionCard({
  icon,
  eyebrow,
  title,
  children,
  className = '',
}: {
  icon?: React.ReactNode;
  eyebrow?: string;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`relative overflow-hidden rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 font-sans shadow-card dark:border-[#1E3557] dark:bg-[#0E2340] ${className}`}
    >
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D6952F]/45 to-transparent" />

      {title && (
        <div className="mb-5 flex items-center gap-3.5 border-b border-[#E9E5DC] pb-4 dark:border-[#1E3557]">
          {icon && (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B] shadow-2xs dark:bg-[#1D3B66]">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            {eyebrow && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#C8842D] dark:text-[#F0C27B]">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-0.5 truncate text-base sm:text-lg font-bold tracking-[-0.01em] text-[#061B36] dark:text-white">
              {title}
            </h2>
          </div>
        </div>
      )}
      <div>{children}</div>
    </section>
  );
}

function FactTile({
  icon,
  label,
  value,
  muted = false,
}: {
  icon: React.ReactNode;
  label: string;
  value?: React.ReactNode;
  muted?: boolean;
}) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="flex items-start gap-3.5 rounded-xl border border-[#E9E5DC]/80 bg-[#FAF8F5] p-4 transition-colors hover:border-[#D6952F]/40 dark:border-[#1E3557] dark:bg-[#081B33]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#D6952F] shadow-2xs dark:bg-[#0E2340] dark:text-[#F0C27B]">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B6479] dark:text-slate-400">
          {label}
        </dt>
        <dd
          className={`mt-1 break-words text-sm leading-snug ${
            muted
              ? 'font-medium text-[#8C6A2A] dark:text-[#F0C27B]'
              : 'font-semibold text-[#061B36] dark:text-[#EAEFFB]'
          }`}
        >
          {value}
        </dd>
      </div>
    </div>
  );
}

function SnapshotRow({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#E9E5DC]/70 py-2.5 text-sm last:border-b-0 dark:border-[#1E3557]/70">
      <dt className="shrink-0 font-medium text-[#5B6479] dark:text-slate-400">{label}</dt>
      <dd className="break-words text-right font-semibold text-[#061B36] dark:text-white">
        {value}
      </dd>
    </div>
  );
}

function MaskedBlock({
  label,
  value,
  className = '',
}: {
  label: string;
  value?: string | null;
  className?: string;
}) {
  if (!value) return null;
  return (
    <div className={className}>
      <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B6479] dark:text-slate-400">
        <LockIcon className="h-3.5 w-3.5 text-[#D6952F]" /> {label}
      </p>
      <div className="relative mt-2 overflow-hidden rounded-xl border border-dashed border-[#D6952F]/40 bg-[#FAF8F5] px-4 py-4 dark:border-[#1E3557] dark:bg-[#081B33]">
        <div aria-hidden="true" className="select-none space-y-2.5 blur-[4px]">
          <div className="h-2.5 w-4/5 rounded-full bg-[#E9E5DC] dark:bg-[#1E3557]" />
          <div className="h-2.5 w-full rounded-full bg-[#E9E5DC] dark:bg-[#1E3557]" />
          <div className="h-2.5 w-3/5 rounded-full bg-[#E9E5DC] dark:bg-[#1E3557]" />
        </div>
        <span className="absolute inset-0 flex items-center justify-center px-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6952F]/40 bg-white px-3.5 py-1 text-xs font-semibold text-[#061B36] shadow-2xs dark:bg-[#0E2340] dark:text-[#F0C27B]">
            <LockIcon className="h-3.5 w-3.5 text-[#D6952F]" />
            Subscriber Vault Access Required
          </span>
        </span>
      </div>
    </div>
  );
}

function CopyEmailButton({ email, className = '' }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9E5DC] bg-white px-4 py-2 text-xs font-semibold text-[#061B36] hover:bg-slate-50 dark:border-[#1E3557] dark:bg-[#0E2340] dark:text-white dark:hover:bg-[#152E50] transition-colors cursor-pointer ${className}`}
    >
      {copied ? (
        <>
          <HiCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          <span className="text-emerald-600 dark:text-emerald-400">Copied to Clipboard</span>
        </>
      ) : (
        <>
          <HiDocumentDuplicate className="h-4 w-4 text-[#D6952F]" />
          <span>Copy Recruiter Email</span>
        </>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Opportunity Detail Page                                      */
/* ------------------------------------------------------------------ */

export default function OpportunityPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const { user, hasVaultAccess } = useAuth();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !params?.id) return;
    try {
      const raw = window.localStorage.getItem('ge_saved_opportunities');
      const list: Opportunity[] = raw ? JSON.parse(raw) : [];
      setIsSaved(Array.isArray(list) && list.some((item) => item.id === params.id));
    } catch {
      setIsSaved(false);
    }
  }, [params?.id]);

  const toggleSave = () => {
    if (!opportunity || typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem('ge_saved_opportunities');
      const list: Opportunity[] = raw ? JSON.parse(raw) : [];
      const exists = Array.isArray(list) && list.some((item) => item.id === opportunity.id);
      const next = exists
        ? list.filter((item) => item.id !== opportunity.id)
        : [opportunity, ...(Array.isArray(list) ? list : [])];
      window.localStorage.setItem('ge_saved_opportunities', JSON.stringify(next));
      window.dispatchEvent(new Event('ge-saved-jobs-updated'));
      setIsSaved(!exists);
    } catch {
      // Ignore storage errors
    }
  };

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.href;
    try {
      if (navigator.share && opportunity) {
        await navigator.share({ title: opportunity.title, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Ignore share cancellation
    }
  };

  const handleBack = (e: React.MouseEvent) => {
    if (canGoBackInApp()) {
      e.preventDefault();
      router.back();
    }
  };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    fetchOpportunity(params.id)
      .then(setOpportunity)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FEFDF9] font-sans dark:bg-[#06142A]">
        <section className="bg-gradient-to-b from-[#061B36] via-[#092244] to-[#0A2645] py-10 px-4 sm:py-12">
          <div className="mx-auto max-w-[1240px]">
            <Skeleton className="h-4 w-36 bg-white/20 rounded-md" />
            <Skeleton className="mt-5 h-6 w-48 bg-white/20 rounded-full" />
            <Skeleton className="mt-4 h-12 w-3/4 bg-white/20 rounded-xl" />
            <Skeleton className="mt-4 h-6 w-1/3 bg-white/20 rounded-md" />
            <Skeleton className="mt-8 h-8 w-1/2 bg-white/20 rounded-lg" />
          </div>
        </section>
        <div className="mx-auto max-w-[1240px] px-4 py-8 sm:py-10">
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              <Skeleton className="h-72 rounded-2xl bg-[#E9E5DC]/40 dark:bg-[#1E3557]/40 animate-pulse" />
              <Skeleton className="h-56 rounded-2xl bg-[#E9E5DC]/40 dark:bg-[#1E3557]/40 animate-pulse" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-80 rounded-2xl bg-[#E9E5DC]/40 dark:bg-[#1E3557]/40 animate-pulse" />
              <Skeleton className="h-52 rounded-2xl bg-[#E9E5DC]/40 dark:bg-[#1E3557]/40 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="min-h-screen bg-[#FEFDF9] font-sans dark:bg-[#06142A] py-12 px-4">
        <div className="mx-auto max-w-2xl">
          <Card className="p-8 text-center border-[#E9E5DC] dark:border-[#1E3557] dark:bg-[#0E2340]">
            <EmptyState
              icon={<LockIcon className="h-8 w-8 text-[#D6952F]" />}
              title={opportunity ? 'In Preview' : 'Opportunity Not Found'}
              description={
                opportunity
                  ? 'This premium opportunity requires an active Vault subscription to inspect.'
                  : "We couldn't locate this opportunity listing in the live registry."
              }
              action={
                <div className="mt-4 flex items-center justify-center gap-3">
                  {error && (
                    <Button variant="outline" onClick={load}>
                      Try again
                    </Button>
                  )}
                  <Link href="/opportunities" onClick={handleBack}>
                    <Button variant="primary">Back to opportunities</Button>
                  </Link>
                </div>
              }
            />
          </Card>
        </div>
      </div>
    );
  }

  const o = opportunity;
  const L = OPPORTUNITY_FIELD_LABELS;
  const applyEmail = extractEmail(o.applicationContact, o.applicationUrl);
  const externalApplyUrl = getSafeExternalUrl(o.applicationUrl);
  const singleVault = o.vaults && o.vaults.length === 1 ? o.vaults[0] : null;
  const backHref = singleVault
    ? o.isFullAccess
      ? `/opportunities?vaultId=${encodeURIComponent(singleVault.id)}`
      : `/vaults/${singleVault.id}`
    : '/opportunities';
  const backLabel = hasPrevPage
    ? 'Back'
    : singleVault
      ? `Back to ${singleVault.name}`
      : 'Back to opportunities';
  const source =
    o.source && o.source.trim() && o.source.trim().toLowerCase() !== 'not specified'
      ? o.source.trim()
      : null;
  const locked = o.isFullAccess === false;
  const revealCompanyExperience = canRevealCompanyExperience(o, hasVaultAccess);
  const lockMessage = companyExperienceLockMessage(o);
  const companyWithheld = isCompanyWithheld(o, revealCompanyExperience);
  const experienceWithheld = isExperienceWithheld(o, revealCompanyExperience);
  const experience = hasExperience(o.experienceText, o.minExperience, o.maxExperience)
    ? displayExperience(o.experienceText, o.minExperience, o.maxExperience)
    : null;
  const unlockHref = singleVault ? `/vaults/${singleVault.id}` : '/vaults';
  const flag = o.country ? COUNTRY_FLAGS[o.country] || '🌐' : '🌐';
  const countryIso = resolveCountryIso(o.country);
  const formattedId = formatJobId(o.jobId || o.id);

  return (
    <div className="min-h-screen bg-[#FEFDF9] font-sans text-[#1A2236] dark:bg-[#06142A] dark:text-[#EAEFFB]">
      {/* 1. EXECUTIVE HERO HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061B36] via-[#092244] to-[#0A2645] pb-8 pt-6 text-white isolate sm:pb-10 sm:pt-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#15803D]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#D6952F]/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs & Back Navigation */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              tone="dark"
              items={[
                { label: 'Home', href: '/' },
                { label: 'Opportunities', href: '/opportunities' },
                { label: o.title },
              ]}
            />

            <Link
              href={backHref}
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-[#F0C27B] hover:border-[#F0C27B]/50 hover:bg-white/[0.12] hover:text-white transition-colors no-underline"
            >
              <HiArrowLeft className="h-3.5 w-3.5" />
              <span>{backLabel}</span>
            </Link>
          </div>

          {/* Uniform Badges Strip (single Poppins typography) */}
          <div className="flex flex-wrap items-center gap-2">
            {o.isPremium ? (
              <HeroPill tone="gold">
                <SparkleIcon className="h-3.5 w-3.5 text-[#F0C27B]" />
                <span>Premium Role</span>
              </HeroPill>
            ) : (
              <HeroPill tone="emerald">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Opportunity</span>
              </HeroPill>
            )}

            {o.isPremium && o.isFullAccess && (
              <HeroPill tone="emerald">
                <UnlockIcon className="h-3.5 w-3.5" />
                <span>Full Access Unlocked</span>
              </HeroPill>
            )}

            {formattedId && <HeroPill tone="glass">ID: {formattedId}</HeroPill>}
            {o.category && <HeroPill tone="glass">{titleCase(o.category)}</HeroPill>}
            {o.employmentType && <HeroPill tone="glass">{titleCase(o.employmentType)}</HeroPill>}
            {o.experienceLevels &&
              o.experienceLevels.length > 0 &&
              o.experienceLevels.map((lvl) => (
                <HeroPill key={lvl.id} tone="glass">
                  {lvl.name}
                </HeroPill>
              ))}
          </div>

          {/* Role Title & Hero Action Controls */}
          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 max-w-4xl">
              <h1 className="font-sans text-2xl font-bold leading-[1.18] tracking-[-0.02em] text-white sm:text-3xl lg:text-[2.35rem]">
                {o.title}
              </h1>

              {/* Company & Compensation Row */}
              <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                {companyWithheld ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C27B]/35 bg-[#F0C27B]/10 px-3 py-1 text-xs font-semibold text-[#F0C27B]">
                    <LockIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{lockMessage}</span>
                  </span>
                ) : isMeaningful(o.company) ? (
                  <span className="inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-slate-100">
                    <BuildingIcon className="h-4 w-4 text-[#F0C27B] shrink-0" />
                    <span>{o.company}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-300">
                    <BuildingIcon className="h-4 w-4 text-[#F0C27B]/80 shrink-0" />
                    <span>Organization Undisclosed in Preview</span>
                  </span>
                )}

                {isMeaningful(o.salary) && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C27B]/40 bg-[#F0C27B]/15 px-3 py-1 text-xs sm:text-sm font-semibold text-[#F0C27B]">
                    <CurrencyIcon className="h-4 w-4 shrink-0" />
                    <span>{o.salary}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleSave}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition cursor-pointer ${
                  isSaved
                    ? 'border-[#F0C27B] bg-[#F0C27B]/20 text-[#F0C27B]'
                    : 'border-white/20 bg-white/[0.08] text-white hover:border-[#F0C27B]/70'
                }`}
              >
                {isSaved ? (
                  <HiBookmark className="h-4 w-4 text-[#F0C27B]" />
                ) : (
                  <HiOutlineBookmark className="h-4 w-4" />
                )}
                <span>{isSaved ? 'Saved' : 'Save Role'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.08] px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#F0C27B]/70 cursor-pointer"
              >
                {linkCopied ? (
                  <HiCheck className="h-4 w-4 text-emerald-300" />
                ) : (
                  <HiShare className="h-4 w-4" />
                )}
                <span>{linkCopied ? 'Link Copied' : 'Share'}</span>
              </button>

              <Link
                href={user ? `/dashboard/opportunities/${o.id}` : '/login'}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F0C27B]/45 bg-[#F0C27B]/15 px-3.5 py-2 text-xs font-semibold text-[#F0C27B] backdrop-blur-md transition hover:bg-[#F0C27B] hover:text-[#061B36] no-underline"
              >
                <SparkleIcon className="h-3.5 w-3.5" />
                <span>AI Analytics</span>
              </Link>
            </div>
          </div>

          {/* Quick Facts Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-white/10 pt-4">
            {o.location && <HeroFact icon={<PinIcon className="h-4 w-4" />}>{o.location}</HeroFact>}
            {o.country && (
              <HeroFact icon={<GlobeIcon className="h-4 w-4" />}>
                <span className="inline-flex items-center gap-1.5">
                  {countryIso ? (
                    <CountryFlagIcon
                      isoCode={countryIso}
                      fallbackEmoji={flag}
                      className="h-3 w-4"
                    />
                  ) : null}
                  <span>{o.country}</span>
                </span>
              </HeroFact>
            )}
            {experience && !experienceWithheld && (
              <HeroFact icon={<BarsIcon className="h-4 w-4" />}>{experience}</HeroFact>
            )}
            {isMeaningful(o.industry) && (
              <HeroFact icon={<LayersIcon className="h-4 w-4" />}>{o.industry}</HeroFact>
            )}
            {o.publishedDate && (
              <HeroFact icon={<FileTextIcon className="h-4 w-4" />}>
                Posted {formatDate(o.publishedDate)}
              </HeroFact>
            )}
          </div>
        </div>
      </section>

      {/* 2. MAIN CONTENT (2-COLUMN EXECUTIVE BRIEFING) */}
      <section className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
          {/* LEFT COLUMN */}
          <div className="space-y-6 min-w-0">
            {/* Section 1: Job Specifications */}
            <ExecutiveSectionCard
              icon={<BriefcaseIcon className="h-5 w-5" />}
              eyebrow="Opportunity Overview"
              title="Role Specifications & Key Facts"
            >
              <dl className="grid gap-3.5 sm:grid-cols-2">
                <FactTile
                  icon={<BuildingIcon className="h-4 w-4" />}
                  label="Organization / Hiring Partner"
                  muted={companyWithheld}
                  value={
                    companyWithheld ? (
                      <span className="inline-flex items-center gap-1.5">
                        <LockIcon className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                        <span>{lockMessage}</span>
                      </span>
                    ) : isMeaningful(o.company) ? (
                      o.company
                    ) : (
                      'Confidential Hiring Partner'
                    )
                  }
                />
                <FactTile
                  icon={<CurrencyIcon className="h-4 w-4" />}
                  label="Compensation & Currency"
                  value={
                    isMeaningful(o.salary)
                      ? o.currency && !o.salary?.toUpperCase().includes(o.currency.toUpperCase())
                        ? `${o.salary} (${o.currency})`
                        : o.salary
                      : isMeaningful(o.currency)
                        ? `Executive Package (${o.currency})`
                        : undefined
                  }
                />
                <FactTile
                  icon={<LayersIcon className="h-4 w-4" />}
                  label={L.sector}
                  value={isMeaningful(o.industry) ? o.industry : undefined}
                />
                <FactTile
                  icon={<PinIcon className="h-4 w-4" />}
                  label={L.location}
                  value={isMeaningful(o.location) ? o.location : undefined}
                />
                <FactTile
                  icon={<GlobeIcon className="h-4 w-4" />}
                  label="Target Market / Country"
                  value={
                    isMeaningful(o.country) ? (
                      <span className="inline-flex items-center gap-2">
                        {countryIso ? (
                          <CountryFlagIcon
                            isoCode={countryIso}
                            fallbackEmoji={flag}
                            className="h-3 w-4"
                          />
                        ) : null}
                        <span>{o.country}</span>
                      </span>
                    ) : undefined
                  }
                />
                <FactTile
                  icon={<TagIcon className="h-4 w-4" />}
                  label="Functional Area"
                  value={isMeaningful(o.functionalArea) ? o.functionalArea : undefined}
                />
                <FactTile
                  icon={<BriefcaseIcon className="h-4 w-4" />}
                  label="Work Model / Engagement"
                  value={o.employmentType ? titleCase(o.employmentType) : undefined}
                />
                <FactTile
                  icon={<BarsIcon className="h-4 w-4" />}
                  label={L.experience}
                  muted={experienceWithheld}
                  value={
                    experienceWithheld ? (
                      <span className="inline-flex items-center gap-1.5">
                        <LockIcon className="h-3.5 w-3.5 shrink-0 text-[#D6952F]" />
                        <span>{lockMessage}</span>
                      </span>
                    ) : (
                      experience
                    )
                  }
                />
                {!locked && o.experienceLevels && o.experienceLevels.length > 0 && (
                  <FactTile
                    icon={<AwardIcon className="h-4 w-4" />}
                    label="Seniority Tier"
                    value={o.experienceLevels.map((lvl) => lvl.name).join(' · ')}
                  />
                )}
                {!locked && isMeaningful(o.externalRef) && (
                  <FactTile
                    icon={<FileTextIcon className="h-4 w-4" />}
                    label="External Reference"
                    value={o.externalRef}
                  />
                )}
              </dl>
            </ExecutiveSectionCard>

            {/* Section 2: Locked Preview OR Structured Requirements & Description */}
            {locked ? (
              <ExecutiveSectionCard
                icon={<LockIcon className="h-5 w-5" />}
                eyebrow="Subscriber Vault Access"
                title="Full Requirements & Contacts Protected"
              >
                <div className="rounded-xl border border-[#F0C27B]/40 bg-[#FAF8F5] p-4 sm:p-5 dark:bg-[#081B33]">
                  <p className="text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                    Direct hiring partner identity, complete candidate requirements, qualification
                    criteria, and unmediated recruiter contact details are protected under
                    Opportunity Vault subscriptions.
                  </p>
                </div>

                <div className="mt-5 grid gap-5 border-t border-[#E9E5DC] pt-5 sm:grid-cols-2 dark:border-[#1E3557]">
                  <MaskedBlock label={L.qualification} value={o.lockedPreview?.qualification} />
                  <MaskedBlock label={L.otherDetails} value={o.lockedPreview?.otherDetails} />
                  <MaskedBlock
                    className="sm:col-span-2"
                    label={L.howToApply}
                    value={o.lockedPreview?.howToApply}
                  />
                </div>
              </ExecutiveSectionCard>
            ) : (
              <>
                {isMeaningful(o.qualification) && (
                  <ExecutiveSectionCard
                    icon={<AwardIcon className="h-5 w-5" />}
                    eyebrow="Requirements & Criteria"
                    title={L.qualification}
                  >
                    <FormattedOpportunityText text={o.qualification ?? ''} />
                  </ExecutiveSectionCard>
                )}

                {isMeaningful(o.description) && (
                  <ExecutiveSectionCard
                    icon={<FileTextIcon className="h-5 w-5" />}
                    eyebrow="Role Context & Responsibilities"
                    title={L.otherDetails}
                  >
                    <FormattedOpportunityText text={o.description ?? ''} />
                  </ExecutiveSectionCard>
                )}
              </>
            )}

            {/* Section 3: Curated Opportunity Assurance */}
            <div className="flex items-start gap-4 rounded-2xl border border-[#E9E5DC] bg-white p-5 font-sans shadow-card dark:border-[#1E3557] dark:bg-[#0E2340]">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B] dark:bg-[#1D3B66]">
                <ShieldCheckIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#061B36] dark:text-white">
                  Curated Opportunity Standards
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#5B6479] dark:text-slate-300">
                  Every opportunity in Gravitas Edge is reviewed and curated from retained search
                  partners, corporate hiring teams, and verified leadership networks — never scraped
                  from public job boards.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: ACTION CARD & MANDATE SNAPSHOT */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {locked ? (
              <div className="relative overflow-hidden rounded-2xl border border-[#D6952F]/40 bg-gradient-to-b from-[#061B36] to-[#0A2645] p-6 font-sans text-white shadow-xl isolate">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#D6952F]/20 blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 rounded-full border border-white/10"
                />

                <div className="relative z-10">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] text-[#F0C27B]">
                    <LockIcon className="h-5 w-5" />
                  </span>

                  <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F0C27B]">
                    Premium Subscriber Vault
                  </p>
                  <h2 className="mt-1 text-lg sm:text-xl font-bold leading-snug text-white">
                    Unlock Full Role Details
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#C9D3EA]">
                    Gain verified access to decision-maker contacts, organization details, and
                    direct application pathways for this role.
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                    {[
                      'Direct hiring partner & recruiter email',
                      'Exact organization & leadership context',
                      'Full requirements & experience parameters',
                      'Direct application routes without queues',
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                        <span className="mt-0.5 inline-flex shrink-0 items-center justify-center rounded-full bg-emerald-500/20 p-1 text-emerald-400">
                          <HiCheck className="h-3 w-3" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={unlockHref}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F0C27B] to-[#D6952F] px-6 py-3.5 text-sm font-bold text-[#061B36] shadow-lg hover:brightness-105 transition-all hover:-translate-y-0.5 no-underline cursor-pointer"
                  >
                    <span>Unlock Full Access</span>
                    <HiArrowRight className="h-4 w-4" />
                  </Link>

                  <p className="mt-3 text-center text-xs text-[#AEB9D6]">
                    One-time payment or flexible term · No auto-debit
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-emerald-500/40 bg-white font-sans shadow-card dark:border-emerald-500/30 dark:bg-[#0E2340]">
                <div className="relative border-b border-[#E9E5DC] bg-gradient-to-b from-emerald-50/70 to-white px-6 py-5 dark:border-[#1E3557] dark:from-emerald-950/20 dark:to-[#0E2340]">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#061B36] text-[#F0C27B] shadow-2xs dark:bg-[#1D3B66]">
                      <SendIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#061B36] dark:text-white">
                        How to Apply
                      </h2>
                      <p className="text-xs font-medium text-[#5B6479] dark:text-slate-400">
                        Connect directly with the hiring team
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {applyEmail && (
                    <a
                      href={buildApplyMailto(applyEmail, {
                        title: o.title,
                        company: revealCompanyExperience ? o.company : undefined,
                      })}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#061B36] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#10243E] dark:bg-[#F0C27B] dark:text-[#061B36] dark:hover:bg-[#D6952F] transition-all hover:-translate-y-0.5 no-underline"
                    >
                      <span>Apply via Direct Email</span>
                      <HiArrowRight className="h-4 w-4" />
                    </a>
                  )}

                  {externalApplyUrl && (
                    <a
                      href={externalApplyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition-all hover:-translate-y-0.5 no-underline ${
                        applyEmail
                          ? 'border border-[#D6952F]/50 bg-[#FAF8F5] text-[#061B36] hover:bg-[#FFF3D9] dark:bg-[#081B33] dark:text-[#F0C27B]'
                          : 'bg-[#061B36] text-white shadow-sm hover:bg-[#10243E] dark:bg-[#F0C27B] dark:text-[#061B36] dark:hover:bg-[#D6952F]'
                      }`}
                    >
                      <span>Open Official Application Link</span>
                      <HiArrowTopRightOnSquare className="h-4 w-4" />
                    </a>
                  )}

                  {applyEmail && (
                    <div className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] p-4 dark:border-[#1E3557] dark:bg-[#081B33]">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B6479] dark:text-slate-400">
                        Direct Recruiter Email
                      </p>
                      <a
                        href={`mailto:${applyEmail}`}
                        className="mt-1 block break-all text-sm font-semibold text-[#061B36] hover:text-[#D6952F] dark:text-white dark:hover:text-[#F0C27B] transition-colors"
                      >
                        {applyEmail}
                      </a>
                      <CopyEmailButton email={applyEmail} className="mt-3 w-full" />
                    </div>
                  )}

                  {isMeaningful(o.applicationContact) && (
                    <div className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] p-4 dark:border-[#1E3557] dark:bg-[#081B33]">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B6479] dark:text-slate-400">
                        Submission &amp; Contact Instructions
                      </p>
                      <p className="mt-1.5 whitespace-pre-line break-words text-sm font-medium leading-relaxed text-[#061B36] dark:text-slate-200">
                        {o.applicationContact}
                      </p>
                    </div>
                  )}

                  {!applyEmail && !externalApplyUrl && !isMeaningful(o.applicationContact) && (
                    <div className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] p-4 text-sm text-[#5B6479] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-400">
                      An application pathway is being verified for this role. Please check back
                      shortly or reach out to our advisory team.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Mandate Snapshot Card */}
            <ExecutiveSectionCard
              icon={<InfoIcon className="h-5 w-5" />}
              eyebrow="Mandate Summary"
              title="At a Glance"
            >
              <dl className="space-y-0.5">
                <SnapshotRow label="Job ID" value={formattedId || o.jobId || 'N/A'} />
                {!locked && isMeaningful(o.jobId) && o.jobId !== formattedId && (
                  <SnapshotRow label="Registry ID" value={o.jobId} />
                )}
                {!locked && isMeaningful(o.externalRef) && (
                  <SnapshotRow label="External Ref" value={o.externalRef} />
                )}
                <SnapshotRow label="Status" value={o.status ? titleCase(o.status) : undefined} />
                <SnapshotRow label="Date Posted" value={formatDate(o.publishedDate)} />
                <SnapshotRow label="Source" value={source || 'Gravitas Edge Consulting'} />
                <SnapshotRow
                  label="Category"
                  value={o.category ? titleCase(o.category) : undefined}
                />
                {!locked && isMeaningful(o.currency) && (
                  <SnapshotRow label="Currency" value={o.currency} />
                )}
                <SnapshotRow
                  label={
                    o.vaults && o.vaults.length > 1 ? 'Opportunity Vaults' : 'Opportunity Vault'
                  }
                  value={
                    o.vaults?.length ? (
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {o.vaults.map((v) => (
                          <Link
                            key={v.id}
                            href={
                              !locked
                                ? `/opportunities?vaultId=${encodeURIComponent(v.id)}`
                                : `/vaults/${v.id}`
                            }
                            className="rounded-md bg-[#061B36] px-2.5 py-1 text-xs font-semibold text-[#F0C27B] hover:bg-[#102E57] no-underline"
                          >
                            {v.name}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      'Global Access'
                    )
                  }
                />
              </dl>
            </ExecutiveSectionCard>
          </aside>
        </div>
      </section>
    </div>
  );
}
