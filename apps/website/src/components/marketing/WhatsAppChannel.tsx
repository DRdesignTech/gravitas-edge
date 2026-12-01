'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BRAND_LOGO_SRC } from '@/lib/brand';
import ScrollReveal from './ScrollReveal';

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

function DoubleCheckIcon({ className = 'h-3 w-3.5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 16 11"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 6l3 3L11 2" />
      <path d="M5 6l3 3L15 2" />
    </svg>
  );
}

function SearchIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  );
}

function ChatBubbleIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9H7V9h10v2zm-4 4H7v-2h6v2z" />
    </svg>
  );
}

function ChannelsIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M8 12h8M12 8v8" />
    </svg>
  );
}

function PinIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 3H8v2l2 2v5l-2 2v2h3v5l1 1 1-1v-5h3v-2l-2-2V7l2-2V3z" />
    </svg>
  );
}

function PhoneIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
    </svg>
  );
}

function StatusRingIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" d="M12 3a9 9 0 018.485 6M20.485 15A9 9 0 0112 21M3.515 15A9 9 0 013.515 9" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function UsersIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
  );
}

function MoreDotsIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="5" r="1.75" />
      <circle cx="12" cy="12" r="1.75" />
      <circle cx="12" cy="19" r="1.75" />
    </svg>
  );
}

function ChevronDownIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function ChevronLeftIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 19l-7-7 7-7" />
    </svg>
  );
}

function GravitasAvatar({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-10 w-10';
  return (
    <div
      className={`${dims} shrink-0 overflow-hidden rounded-full border border-[#D6952F]/40 bg-white p-0.5 shadow-2xs`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={BRAND_LOGO_SRC}
        alt="Gravitas Edge Consulting"
        className="h-full w-full rounded-full object-contain"
      />
    </div>
  );
}

type FeedMessage = {
  id: string;
  tag: string;
  title: string;
  details: string[];
  image?: string;
  time: string;
  forwards?: number;
  outgoing?: boolean;
};

type ThreadItem = {
  id: string;
  kind: 'channel' | 'chat';
  name: string;
  subtitle: string;
  lastTime: string;
  unread: number;
  followers: string;
  pinnedText?: string;
  isDiscover?: boolean;
  messages: FeedMessage[];
};

const THREADS: ThreadItem[] = [
  {
    id: 'gravitas-official',
    kind: 'channel',
    name: 'Gravitas Edge Official',
    subtitle: 'VP Operations · Dubai DIFC — Direct pathway live',
    lastTime: '2:40 pm',
    unread: 3,
    followers: '14.2K followers',
    pinnedText:
      'Pinned: Official Gravitas Edge updates — full opportunity details and direct hiring contacts are available through Opportunity Vaults.',
    messages: [
      {
        id: 'go-1',
        tag: 'UAE & Global Vault',
        title: 'VP Operations · Dubai DIFC — Pre-Market Executive Mandate',
        image: '/images/vault_uae_global.jpg',
        details: [
          'Sector: Enterprise FinTech & Logistics',
          'Experience: 12–18+ Years Leadership',
          'Compensation: AED 55,000 – 75,000 / month (Tax-Free)',
        ],
        time: '2:35 pm',
        forwards: 44,
      },
      {
        id: 'go-2',
        tag: 'Opportunity Alert',
        title: 'Selected direct hiring-team pathways added across India, UAE & Remote',
        details: [
          'Verified mandates curated directly from search committees & retained partners.',
        ],
        time: '2:40 pm',
        forwards: 19,
      },
    ],
  },
  {
    id: 'gravitas-executive',
    kind: 'channel',
    name: 'Gravitas Executive & CXO',
    subtitle: 'Chief Technology Officer · FinTech (London)',
    lastTime: '1:15 pm',
    unread: 2,
    followers: '8.7K followers',
    pinnedText:
      'Pinned: 15+ years CXO, MD, VP & Board mandates across India and Global corridors.',
    messages: [
      {
        id: 'ge-1',
        tag: 'Executive Vault · 15+ Yrs',
        title: 'Chief Technology Officer · Series C FinTech',
        image: '/images/vault_executive.jpg',
        details: [
          'Location: London / Hybrid',
          'Experience: 15+ Years Technology & P&L',
          'Compensation: £180k – £220k + Equity',
        ],
        time: '1:15 pm',
        forwards: 29,
      },
    ],
  },
  {
    id: 'gravitas-uae',
    kind: 'channel',
    name: 'Gravitas UAE & Global',
    subtitle: '11.4K followers',
    lastTime: 'Yesterday',
    unread: 0,
    followers: '11.4K followers',
    isDiscover: true,
    pinnedText:
      'Pinned: International on-site & relocation mandates across Dubai, GCC, UK, and Singapore.',
    messages: [
      {
        id: 'gu-1',
        tag: 'GCC · Direct Pathway',
        title: 'Director of Infrastructure · Enterprise SaaS (Dubai)',
        details: [
          'Location: Dubai, UAE',
          'Experience: 10–15 Years',
          'Pathway: Direct Talent Partner Contact inside Global Vault',
        ],
        time: 'Yesterday',
        forwards: 36,
      },
    ],
  },
  {
    id: 'gravitas-remote',
    kind: 'channel',
    name: 'Gravitas Remote Feed',
    subtitle: '9.1K followers',
    lastTime: 'Yesterday',
    unread: 0,
    followers: '9.1K followers',
    isDiscover: true,
    pinnedText:
      'Pinned: Cross-border remote roles across Engineering, Product, Finance, and Operations.',
    messages: [
      {
        id: 'gr-1',
        tag: 'Global Remote',
        title: 'Distinguished AI Platform Architect · Global Remote',
        details: [
          'Time Zone: EMEA / North America overlap',
          'Compensation: $210k – $260k',
        ],
        time: 'Yesterday',
        forwards: 41,
      },
    ],
  },
  {
    id: 'gravitas-support',
    kind: 'chat',
    name: 'Gravitas Edge Support',
    subtitle: 'Ask about Vaults, Plans or your Account',
    lastTime: 'Online',
    unread: 1,
    followers: 'Official WhatsApp Business Chat',
    pinnedText:
      'Pinned: Direct WhatsApp Business support — typical response during business hours.',
    messages: [
      {
        id: 'gs-1',
        tag: 'WhatsApp Business',
        title: 'Hello! Welcome to Gravitas Edge Consulting.',
        details: [
          'Ask us about Opportunity Vaults, plan selection, billing, or Recruitment Vendor Access.',
        ],
        time: '10:00 am',
      },
    ],
  },
  {
    id: 'gravitas-advisory',
    kind: 'chat',
    name: 'Gravitas Vault Advisory',
    subtitle: 'Free guidance on which Vault fits you',
    lastTime: 'Online',
    unread: 0,
    followers: 'Career & Subscription Advisory',
    pinnedText:
      'Pinned: Share your years of experience & target region for a Vault recommendation.',
    messages: [
      {
        id: 'ga-1',
        tag: 'Advisory Desk',
        title: 'Not sure which Opportunity Vault matches your profile?',
        details: [
          'Tell us your experience band (0–5, 5–10, 10–15, 15+ yrs) and target market (India, UAE/Global, Remote).',
        ],
        time: '10:05 am',
      },
    ],
  },
];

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
  const containerRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const [railMode, setRailMode] = useState<'channels' | 'chats'>('channels');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [activeId, setActiveId] = useState<string>('gravitas-official');
  const [search, setSearch] = useState('');
  const [chatDraft, setChatDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [customMessages, setCustomMessages] = useState<Record<string, FeedMessage[]>>({});

  const activeThread = useMemo(
    () => THREADS.find((t) => t.id === activeId) ?? THREADS[0],
    [activeId],
  );

  const primaryList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return THREADS.filter((t) => {
      if (t.kind !== (railMode === 'chats' ? 'chat' : 'channel')) return false;
      if (railMode === 'channels' && t.isDiscover) return false;
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.subtitle.toLowerCase().includes(q);
    });
  }, [railMode, search]);

  const discoverChannels = useMemo(() => {
    if (railMode !== 'channels') return [];
    const q = search.trim().toLowerCase();
    return THREADS.filter((t) => {
      if (t.kind !== 'channel' || !t.isDiscover) return false;
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.subtitle.toLowerCase().includes(q);
    });
  }, [railMode, search]);

  const switchMode = (mode: 'channels' | 'chats') => {
    setRailMode(mode);
    setMobileView('list');
    const first = THREADS.find((t) => t.kind === (mode === 'chats' ? 'chat' : 'channel'));
    if (first) setActiveId(first.id);
  };

  const openThread = (id: string) => {
    setActiveId(id);
    setMobileView('chat');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatDraft.trim();
    if (!text) return;
    const targetId = activeThread.id;
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const outgoing: FeedMessage = {
      id: `out-${Date.now()}`,
      tag: 'You',
      title: text,
      details: [],
      time: nowLabel,
      outgoing: true,
    };
    setCustomMessages((prev) => ({
      ...prev,
      [targetId]: [...(prev[targetId] ?? []), outgoing],
    }));
    setChatDraft('');
    setIsTyping(true);
    window.setTimeout(() => {
      setIsTyping(false);
      setCustomMessages((prev) => ({
        ...prev,
        [targetId]: [
          ...(prev[targetId] ?? []),
          {
            id: `in-${Date.now()}`,
            tag: 'Gravitas Edge Support',
            title: 'Click "Open WhatsApp Chat" to send this directly to our team.',
            details: ['Our support & advisory team replies on WhatsApp Business.'],
            time: nowLabel,
          },
        ],
      }));
    }, 650);
  };

  const allMessages = [
    ...activeThread.messages,
    ...(customMessages[activeThread.id] ?? []),
  ];

  useEffect(() => {
    // Keep clean reset when switching threads
    setIsTyping(false);
  }, [activeId]);

  return (
    <div ref={containerRef} className="space-y-8">
      {/* Section Heading */}
      <ScrollReveal className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#00A884]/30 bg-[#00A884]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#008069] dark:text-[#25D366]">
          <span className="h-2 w-2 rounded-full bg-[#25D366] animate-pulse" />
          Live WhatsApp Intelligence
        </span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#061B36] sm:text-4xl dark:text-white">
          {title}
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-[#5B6479] dark:text-slate-300">
          {description}
        </p>
      </ScrollReveal>

      {/* Dark-Mode web.whatsapp.com Window (Full Width & Fixed Height) */}
      <ScrollReveal delay={80}>
        <div className="w-full overflow-hidden rounded-2xl border border-[#222E35] bg-[#111B21] text-[#E9EDEF] shadow-[0_24px_60px_-20px_rgba(6,27,54,0.45)]">
          <div className="flex flex-col lg:flex-row lg:h-[640px]">
            {/* ═══════════════════════════════════════════════════════════
                1. FAR-LEFT VERTICAL ICON RAIL (Desktop web.whatsapp.com)
                ═══════════════════════════════════════════════════════════ */}
            <div className="hidden lg:flex flex-col items-center justify-between border-r border-[#2A3942] bg-[#202C33] w-[60px] py-3.5 shrink-0">
              <div className="flex lg:flex-col items-center gap-2">
                {/* Chats Rail Button */}
                <button
                  type="button"
                  onClick={() => switchMode('chats')}
                  title="Gravitas Chats"
                  aria-label="Gravitas Chats"
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full transition cursor-pointer ${
                    railMode === 'chats'
                      ? 'bg-[#374248] text-white'
                      : 'text-[#AEBAC1] hover:bg-[#2A3942]'
                  }`}
                >
                  <ChatBubbleIcon className="h-5 w-5" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#25D366]" />
                </button>

                {/* Calls (decorative rail icon matching web.whatsapp) */}
                <a
                  href={WHATSAPP_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="WhatsApp Support"
                  aria-label="WhatsApp Support"
                  className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-[#AEBAC1] transition hover:bg-[#2A3942]"
                >
                  <PhoneIcon className="h-5 w-5" />
                </a>

                {/* Status / Updates (decorative rail icon matching web.whatsapp) */}
                <button
                  type="button"
                  onClick={() => switchMode('channels')}
                  title="Updates"
                  aria-label="Updates"
                  className="hidden sm:flex relative h-10 w-10 items-center justify-center rounded-full text-[#AEBAC1] transition hover:bg-[#2A3942] cursor-pointer"
                >
                  <StatusRingIcon className="h-5 w-5" />
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#25D366]" />
                </button>

                {/* Channels Rail Button */}
                <button
                  type="button"
                  onClick={() => switchMode('channels')}
                  title="Gravitas Channels"
                  aria-label="Gravitas Channels"
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full transition cursor-pointer ${
                    railMode === 'channels'
                      ? 'bg-[#374248] text-white'
                      : 'text-[#AEBAC1] hover:bg-[#2A3942]'
                  }`}
                >
                  <ChannelsIcon className="h-5 w-5" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#25D366]" />
                </button>

                {/* Communities (switches to channels) */}
                <button
                  type="button"
                  onClick={() => switchMode('channels')}
                  title="Gravitas Communities"
                  aria-label="Gravitas Communities"
                  className="hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-[#AEBAC1] transition hover:bg-[#2A3942] cursor-pointer"
                >
                  <UsersIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="flex lg:flex-col items-center gap-2.5">
                <GravitasAvatar size="sm" />
              </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════
                2. LEFT LIST PANEL (Mobile App List / Desktop Channels-Chats)
                ═══════════════════════════════════════════════════════════ */}
            <aside
              className={`${
                mobileView === 'list' ? 'flex' : 'hidden'
              } lg:flex flex-col border-b lg:border-b-0 lg:border-r border-[#222E35] bg-[#111B21] h-[620px] lg:h-full lg:w-[360px] shrink-0 min-h-0`}
            >
              {/* Top Header */}
              <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="lg:hidden">
                    <GravitasAvatar size="sm" />
                  </span>
                  <h3 className="text-xl font-bold text-[#E9EDEF]">
                    <span className="lg:hidden">
                      {railMode === 'chats' ? 'WhatsApp' : 'Updates'}
                    </span>
                    <span className="hidden lg:inline">
                      {railMode === 'chats' ? 'Chats' : 'Channels'}
                    </span>
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => switchMode(railMode === 'chats' ? 'channels' : 'chats')}
                  title={railMode === 'chats' ? 'Switch to Channels' : 'Start a Chat'}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#2A3942] text-[#AEBAC1] transition hover:bg-[#202C33] hover:text-white cursor-pointer text-lg leading-none"
                >
                  +
                </button>
              </div>

              {/* Rounded Search Bar */}
              <div className="px-3.5 pb-3">
                <div className="flex items-center gap-2.5 rounded-full bg-[#202C33] px-3.5 py-2">
                  <SearchIcon className="h-4 w-4 shrink-0 text-[#8696A0]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search"
                    aria-label="Search Gravitas chats and channels"
                    className="w-full bg-transparent text-xs text-[#E9EDEF] placeholder-[#8696A0] focus:outline-none"
                  />
                </div>
              </div>

              {/* Active Threads (scrollable within fixed height) */}
              <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#2A3942_transparent]">
                {primaryList.map((item) => {
                  const isActive = item.id === activeThread.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => openThread(item.id)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                        isActive ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]'
                      }`}
                    >
                      <GravitasAvatar size="md" />
                      <div className="min-w-0 flex-1 border-b border-[#222E35] pb-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 truncate text-[13.5px] font-semibold text-[#E9EDEF]">
                            <span className="truncate">{item.name}</span>
                            <VerifiedBadgeIcon className="h-3.5 w-3.5 shrink-0" />
                          </span>
                          <span
                            className={`shrink-0 text-[11px] ${
                              item.unread > 0 ? 'text-[#00A884] font-semibold' : 'text-[#8696A0]'
                            }`}
                          >
                            {item.lastTime}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <p className="truncate text-xs text-[#8696A0]">{item.subtitle}</p>
                          {item.unread > 0 && (
                            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#00A884] px-1.5 text-[10px] font-bold text-[#111B21]">
                              {item.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}

                {/* More Gravitas Channels (Follow section like screenshot) */}
                {discoverChannels.length > 0 && (
                  <div className="pt-3 pb-2">
                    <p className="px-4 pb-2 text-xs font-medium text-[#8696A0]">
                      More Gravitas channels to follow
                    </p>
                    {discoverChannels.map((ch) => {
                      const isActive = ch.id === activeThread.id;
                      return (
                        <div
                          key={ch.id}
                          onClick={() => openThread(ch.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              openThread(ch.id);
                            }
                          }}
                          className={`flex items-center justify-between gap-3 px-4 py-2.5 transition-colors cursor-pointer ${
                            isActive ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <GravitasAvatar size="md" />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="truncate text-[13px] font-semibold text-[#E9EDEF]">
                                  {ch.name}
                                </span>
                                <VerifiedBadgeIcon className="h-3.5 w-3.5 shrink-0" />
                              </div>
                              <p className="text-[11px] text-[#8696A0]">{ch.followers}</p>
                            </div>
                          </div>

                          <a
                            href={WHATSAPP_CHANNEL_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="shrink-0 rounded-full border border-[#2A3942] bg-[#005C4B]/40 px-3.5 py-1 text-xs font-semibold text-[#00A884] transition hover:bg-[#00A884] hover:text-[#111B21] no-underline"
                          >
                            Follow
                          </a>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Mobile Android / iOS WhatsApp Bottom Navigation Bar */}
              <div className="grid grid-cols-4 border-t border-[#222E35] bg-[#111B21] px-2 py-1.5 lg:hidden shrink-0">
                <button
                  type="button"
                  onClick={() => switchMode('chats')}
                  className="flex flex-col items-center gap-1 py-1 cursor-pointer"
                >
                  <span
                    className={`relative flex h-8 w-16 items-center justify-center rounded-full transition ${
                      railMode === 'chats'
                        ? 'bg-[#005C4B]/70 text-[#25D366]'
                        : 'text-[#AEBAC1]'
                    }`}
                  >
                    <ChatBubbleIcon className="h-5 w-5 shrink-0" />
                    <span className="absolute right-3 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#25D366] px-1 text-[9px] font-bold text-[#111B21]">
                      1
                    </span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      railMode === 'chats' ? 'text-white' : 'text-[#8696A0]'
                    }`}
                  >
                    Chats
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('channels')}
                  className="flex flex-col items-center gap-1 py-1 cursor-pointer"
                >
                  <span
                    className={`relative flex h-8 w-16 items-center justify-center rounded-full transition ${
                      railMode === 'channels'
                        ? 'bg-[#005C4B]/70 text-[#25D366]'
                        : 'text-[#AEBAC1]'
                    }`}
                  >
                    <StatusRingIcon className="h-5 w-5 shrink-0" />
                    <span className="absolute right-4 top-1.5 h-1.5 w-1.5 rounded-full bg-[#25D366]" />
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      railMode === 'channels' ? 'text-white' : 'text-[#8696A0]'
                    }`}
                  >
                    Updates
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('channels')}
                  className="flex flex-col items-center gap-1 py-1 cursor-pointer"
                >
                  <span className="flex h-8 w-16 items-center justify-center rounded-full text-[#AEBAC1]">
                    <UsersIcon className="h-5 w-5 shrink-0" />
                  </span>
                  <span className="text-[11px] font-medium text-[#8696A0]">
                    Communities
                  </span>
                </button>

                <a
                  href={WHATSAPP_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1 py-1 no-underline"
                >
                  <span className="flex h-8 w-16 items-center justify-center rounded-full text-[#AEBAC1]">
                    <PhoneIcon className="h-5 w-5 shrink-0" />
                  </span>
                  <span className="text-[11px] font-medium text-[#8696A0]">
                    Calls
                  </span>
                </a>
              </div>
            </aside>

            {/* ═══════════════════════════════════════════════════════════
                3. RIGHT CONVERSATION PANE (Fixed height, inner scroll)
                ═══════════════════════════════════════════════════════════ */}
            <div
              className={`${
                mobileView === 'chat' ? 'flex' : 'hidden'
              } lg:flex relative flex-1 flex-col h-[620px] lg:h-full min-h-0 min-w-0 bg-[#0B141A]`}
            >
              {/* Subtle Dark WhatsApp Doodle Pattern */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    'radial-gradient(#E9EDEF 1px, transparent 1px), radial-gradient(#00A884 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                  backgroundPosition: '0 0, 14px 14px',
                }}
              />

              {/* Top Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-[#222E35] bg-[#202C33] px-3 py-2.5 sm:px-5">
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileView('list')}
                    aria-label="Back to list"
                    className="flex lg:hidden h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#E9EDEF] hover:bg-[#2A3942] cursor-pointer"
                  >
                    <ChevronLeftIcon className="h-5 w-5" />
                  </button>
                  <GravitasAvatar size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold text-[#E9EDEF]">
                        {activeThread.name}
                      </span>
                      <VerifiedBadgeIcon className="h-4 w-4 shrink-0" />
                    </div>
                    <p className="truncate text-[11px] text-[#8696A0]">
                      {isTyping ? (
                        <span className="text-[#00A884] font-semibold">typing...</span>
                      ) : (
                        activeThread.followers
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {activeThread.kind === 'channel' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setRailMode('chats');
                          setActiveId('gravitas-support');
                        }}
                        className="rounded-full border border-[#2A3942] bg-[#111B21] px-3 py-1.5 text-xs font-semibold text-[#E9EDEF] transition hover:border-[#00A884] cursor-pointer"
                      >
                        Open Chat
                      </button>
                      <a
                        href={WHATSAPP_CHANNEL_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#00A884] px-4 py-1.5 text-xs font-bold text-[#111B21] transition hover:bg-[#25D366] no-underline"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        <span>Follow</span>
                      </a>
                    </>
                  ) : (
                    <a
                      href={WHATSAPP_CHAT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#00A884] px-4 py-1.5 text-xs font-bold text-[#111B21] transition hover:bg-[#25D366] no-underline"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      <span>Open WhatsApp Chat</span>
                    </a>
                  )}
                  <span
                    aria-hidden="true"
                    className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-[#AEBAC1] hover:bg-[#2A3942]"
                  >
                    <MoreDotsIcon className="h-4 w-4" />
                  </span>
                </div>
              </div>

              {/* Pinned Banner Strip (matching screenshot) */}
              {(activeThread.pinnedText || note) && (
                <div className="relative z-10 flex items-center gap-2 border-b border-[#222E35] bg-[#182229]/95 px-4 py-2 text-[11.5px] text-[#D1D7DB]">
                  <PinIcon className="h-3.5 w-3.5 shrink-0 text-[#8696A0]" />
                  <span className="truncate">
                    {note ?? activeThread.pinnedText}
                  </span>
                </div>
              )}

              {/* Message Feed (Fixed height parent, inner scroll) */}
              <div
                ref={feedRef}
                className="relative z-10 flex-1 min-h-0 space-y-4 overflow-y-auto px-4 py-5 sm:px-10 [scrollbar-width:thin] [scrollbar-color:#2A3942_transparent]"
              >
                {allMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.outgoing ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[92%] sm:max-w-[520px] overflow-hidden rounded-xl shadow-md ${
                        msg.outgoing
                          ? 'rounded-tr-none bg-[#005C4B] text-[#E9EDEF]'
                          : 'rounded-tl-none bg-[#202C33] text-[#E9EDEF]'
                      }`}
                    >
                      {msg.image && (
                        <div className="relative h-44 w-full overflow-hidden bg-[#061B36]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={msg.image}
                            alt={msg.title}
                            className="h-full w-full object-cover opacity-90"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#061B36]/90 via-[#061B36]/30 to-transparent" />
                          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#00A884] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111B21]">
                              {msg.tag}
                            </span>
                            <GravitasAvatar size="sm" />
                          </div>
                        </div>
                      )}

                      <div className="p-3.5">
                        {!msg.image && (
                          <span className="inline-block rounded bg-[#111B21]/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#00A884]">
                            {msg.tag}
                          </span>
                        )}
                        <p className="mt-1.5 text-[13.5px] font-bold leading-snug text-white">
                          {msg.title}
                        </p>
                        {msg.details.length > 0 && (
                          <div className="mt-2 space-y-1 text-xs text-[#D1D7DB]">
                            {msg.details.map((line) => (
                              <p key={line}>{line}</p>
                            ))}
                          </div>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-3 text-[10.5px] text-[#8696A0]">
                          {msg.forwards ? (
                            <span>↪ {msg.forwards}</span>
                          ) : (
                            <span />
                          )}
                          <span className="inline-flex items-center gap-1">
                            <span>{msg.time}</span>
                            <DoubleCheckIcon className="h-3 w-3.5 text-[#53BDEB]" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-1.5 rounded-xl rounded-tl-none bg-[#202C33] px-4 py-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#8696A0] animate-bounce [animation-delay:0ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#8696A0] animate-bounce [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#8696A0] animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Scroll-to-Bottom Pill (matching web.whatsapp.com) */}
              <button
                type="button"
                onClick={() => {
                  if (feedRef.current) {
                    feedRef.current.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' });
                  }
                }}
                aria-label="Scroll to latest messages"
                className="absolute bottom-20 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#2A3942] bg-[#202C33] text-[#AEBAC1] shadow-lg transition hover:bg-[#2A3942] hover:text-white cursor-pointer"
              >
                <ChevronDownIcon className="h-4 w-4" />
                {activeThread.unread > 0 && (
                  <span className="absolute -top-1.5 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#00A884] px-1 text-[9px] font-bold text-[#111B21]">
                    {activeThread.unread}
                  </span>
                )}
              </button>

              {/* Bottom Bar */}
              {activeThread.kind === 'chat' ? (
                <form
                  onSubmit={handleSendChat}
                  className="relative z-10 flex flex-wrap sm:flex-nowrap items-center gap-2.5 border-t border-[#222E35] bg-[#202C33] px-4 py-2.5 sm:px-5"
                >
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder={`Type a message to ${activeThread.name}...`}
                    aria-label={`Type a message to ${activeThread.name}`}
                    className="flex-1 min-w-[180px] rounded-xl bg-[#2A3942] px-4 py-2 text-xs text-[#E9EDEF] placeholder-[#8696A0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!chatDraft.trim()}
                    className="shrink-0 rounded-xl bg-[#00A884] px-4 py-2 text-xs font-bold text-[#111B21] transition hover:bg-[#25D366] disabled:opacity-50 cursor-pointer"
                  >
                    Send
                  </button>
                  <a
                    href={WHATSAPP_CHAT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2 text-xs font-extrabold text-[#111B21] transition hover:bg-[#20BD5A] no-underline"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Continue on WhatsApp</span>
                  </a>
                </form>
              ) : (
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#222E35] bg-[#202C33] px-4 py-3 sm:px-5">
                  <p className="text-xs text-[#8696A0]">
                    Official Gravitas Edge channel · Instant opportunity &amp; market alerts
                  </p>
                  <a
                    href={WHATSAPP_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#00A884] px-5 py-2 text-xs font-extrabold text-[#111B21] transition hover:bg-[#25D366] no-underline"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>{actionLabel}</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
