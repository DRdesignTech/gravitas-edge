'use client';

import { cancelCheckout, retryCheckout } from '@/lib/checkout-retry';

import Link from 'next/link';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  failPayment,
  fetchAvailableCoupons,
  fetchPaymentSession,
  purchaseBundleOffer,
  purchasePlan,
  validateCoupon,
  verifyPayment,
  verifySubscriptionPayment,
} from '@/lib/services';
import { AvailableCoupon, PaymentSession } from '@/lib/types';
import { Badge, Button, ErrorState, Input, Skeleton, Spinner } from '@/components/ui';
import { formatMoney } from '@/lib/format';
import { getCouponErrorMessage, getErrorMessage } from '@/lib/errors';
import { canGoBackInApp, goBackInApp, useCanGoBack } from '@/lib/navigation';
import { useAuth } from '@/lib/auth';
import { useCurrency } from '@/components/currency/CurrencyProvider';

/**
 * Razorpay checkout. The payment order is created server-side by
 * POST /subscriptions/purchase or POST /subscriptions/offers/purchase
 * (never trusts client prices); Razorpay popup is opened with the returned
 * order_id/key_id, and access is activated only after server verification.
 */

type Phase = 'form' | 'processing' | 'success' | 'failure';
type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'wallet' | 'emandate';

function durationLabel(days: number | null): string {
  if (days === 30) return 'Monthly (30 Days)';
  if (days === 90) return '3 Months (90 Days)';
  if (days === 180) return '6 Months (180 Days)';
  if (days === 365) return 'Yearly (365 Days)';
  return days ? `${days} Days` : '';
}

function CheckIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2.5}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function CrossIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth={2.5}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function ArrowLeftIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
  );
}

function ArrowRightIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
    </svg>
  );
}

function ShieldIcon({ className = 'h-4 w-4' }: { className?: string }) {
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
        d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
      />
    </svg>
  );
}

function LockClosedIcon({ className = 'h-4 w-4' }: { className?: string }) {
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
        d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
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

function SparklesIcon({ className = 'h-4 w-4' }: { className?: string }) {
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
        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
      />
    </svg>
  );
}

function BoltIcon({ className = 'h-4 w-4' }: { className?: string }) {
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
        d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
      />
    </svg>
  );
}

function ChevronDownIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2.2}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Crisp Inline Payment Brand Logos                                           */
/* -------------------------------------------------------------------------- */

function UpiLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 4l8 8-8 8h3.6l8-8-8-8H5z" fill="#FF6F00" />
        <path d="M11.5 4l8 8-8 8h3.6l8-8-8-8h-3.6z" fill="#138808" />
      </svg>
      <span className="text-[10.5px] font-black tracking-tight text-[#374151]">UPI</span>
    </span>
  );
}

function GPayLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M21.6 12.23c0-.71-.06-1.4-.18-2.06H12v3.9h5.38a4.6 4.6 0 01-2 3.02v2.51h3.23c1.89-1.74 2.99-4.3 2.99-7.37z"
          fill="#4285F4"
        />
        <path
          d="M12 22c2.7 0 4.96-.9 6.61-2.4l-3.23-2.51c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.59A9.99 9.99 0 0012 22z"
          fill="#34A853"
        />
        <path
          d="M6.41 13.93A6 6 0 016.1 12c0-.67.11-1.32.31-1.93V7.48H3.07A9.99 9.99 0 002 12c0 1.61.39 3.14 1.07 4.52l3.34-2.59z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.95c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 2.97 14.7 2 12 2a9.99 9.99 0 00-8.93 5.48l3.34 2.59C7.2 7.71 9.4 5.95 12 5.95z"
          fill="#EA4335"
        />
      </svg>
      <span className="text-[10.5px] font-bold tracking-tight text-[#3C4043]">GPay</span>
    </span>
  );
}

function PhonePeLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#5F259F" />
        <path
          d="M9 7.8h6.2M12.1 7.8v3.6c0 1.4-1 2.4-2.4 2.4h-.6l4.6 4.4M14.7 10.6v4.6"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[10px] font-bold tracking-tight text-[#5F259F]">PhonePe</span>
    </span>
  );
}

function PaytmLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <span className="text-[10.5px] font-black tracking-tight text-[#002970]">Pay</span>
      <span className="text-[10.5px] font-black tracking-tight text-[#00BAF2]">tm</span>
    </span>
  );
}

function VisaLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <span className="font-black italic tracking-tight text-[11px] text-[#1A1F71]">VISA</span>
    </span>
  );
}

function MastercardLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <svg className="h-3.5 w-6 shrink-0" viewBox="0 0 36 22" aria-hidden="true">
        <circle cx="13" cy="11" r="9" fill="#EB001B" />
        <circle cx="23" cy="11" r="9" fill="#F79E1B" />
        <path d="M18 3.6a9 9 0 010 14.8 9 9 0 010-14.8z" fill="#FF5F00" />
      </svg>
    </span>
  );
}

function RuPayLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <span className="text-[10.5px] font-extrabold italic tracking-tight text-[#1E2F97]">Ru</span>
      <span className="text-[10.5px] font-extrabold italic tracking-tight text-[#F37021]">Pay</span>
      <svg className="h-2.5 w-2.5 shrink-0" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2 2l5 4-5 4V2z" fill="#F37021" />
        <path d="M6 2l5 4-5 4V2z" fill="#138808" />
      </svg>
    </span>
  );
}

function AmexLogoBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-[#006FCF] px-2 shadow-[0_1px_2px_rgba(6,27,54,0.08)] ${
        compact ? 'h-6' : 'h-7'
      }`}
    >
      <span className="text-[9.5px] font-black tracking-wider text-white">AMEX</span>
    </span>
  );
}

function NetBankingLogoBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-2 text-[10.5px] font-bold text-[#0F172A] shadow-[0_1px_2px_rgba(6,27,54,0.05)]">
      <svg
        className="h-3 w-3 text-[#1D4ED8]"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2L2 7v2h20V7L12 2zm-7 9v7H3v2h18v-2h-2v-7h-2v7h-4v-7h-2v7H7v-7H5z" />
      </svg>
      <span>{name}</span>
    </span>
  );
}

function AmazonPayBadge() {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)]">
      <span className="text-[10.5px] font-extrabold tracking-tight text-[#232F3E]">amazon</span>
      <span className="text-[10.5px] font-bold text-[#FF9900]">pay</span>
    </span>
  );
}

function BhimLogoBadge() {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)]">
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4l7.5 8L7 20h3.6l7.5-8L10.6 4H7z" fill="#F37021" />
        <path d="M12.5 4L20 12l-7.5 8h3.4l7.5-8-7.5-8h-3.4z" fill="#008C45" />
      </svg>
      <span className="text-[10.5px] font-black tracking-tight text-[#1E3A8A]">BHIM</span>
    </span>
  );
}

function MobikwikLogoBadge() {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)]">
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#008DD2" />
        <path
          d="M6.5 16V8l4 4.5L14.5 8v8"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[10.5px] font-bold tracking-tight text-[#005B9F]">MobiKwik</span>
    </span>
  );
}

function FreechargeLogoBadge() {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)]">
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#E3714D" />
        <path d="M13.5 6.5L8.8 13h3.3l-1.3 4.5 4.8-6.5h-3.3l1.2-4.5z" fill="#FFFFFF" />
      </svg>
      <span className="text-[10.5px] font-bold tracking-tight text-[#C2410C]">Freecharge</span>
    </span>
  );
}

function AirtelMoneyBadge() {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2 shadow-[0_1px_2px_rgba(6,27,54,0.05)]">
      <span className="h-2.5 w-2.5 rounded-full bg-[#E40000]" />
      <span className="text-[10.5px] font-bold tracking-tight text-[#B91C1C]">Airtel Money</span>
    </span>
  );
}

function RazorpayBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3395FF]/30 bg-[#EEF6FF] px-2.5 py-1 text-[10.5px] font-bold text-[#072654] dark:border-[#3395FF]/40 dark:bg-[#0D2B52] dark:text-[#93C5FD]">
      <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14.5 2L7.5 14h4.7L9.5 22l9-12h-4.8L14.5 2z" fill="#3395FF" />
      </svg>
      <span>Razorpay Secured</span>
    </span>
  );
}

interface PaymentOptionConfig {
  id: PaymentMethodId;
  razorpayMethod: 'upi' | 'card' | 'netbanking' | 'wallet' | 'emandate';
  title: string;
  subtitle: string;
  badge?: string;
  speed: string;
  fee: string;
  ctaHint: string;
  detailHeadline: string;
  detailNote: string;
  logos: React.ReactNode;
}

const PAYMENT_OPTIONS: PaymentOptionConfig[] = [
  {
    id: 'upi',
    razorpayMethod: 'upi',
    title: 'UPI & QR Apps',
    subtitle: 'GPay, PhonePe, Paytm, BHIM or dynamic Razorpay UPI QR',
    badge: 'Fastest',
    speed: 'Instant (< 5 sec)',
    fee: '₹0 Fee',
    ctaHint: 'via UPI',
    detailHeadline: 'Prioritized first inside Razorpay · UPI & QR',
    detailNote:
      'Opens Razorpay with UPI prioritized at the top for 1-tap approval on GPay, PhonePe, Paytm or BHIM.',
    logos: (
      <div className="flex flex-wrap items-center gap-1.5">
        <GPayLogoBadge />
        <PhonePeLogoBadge />
        <PaytmLogoBadge />
        <BhimLogoBadge />
        <UpiLogoBadge />
      </div>
    ),
  },
  {
    id: 'card',
    razorpayMethod: 'card',
    title: 'Credit & Debit Cards',
    subtitle: 'Visa, Mastercard, RuPay, Amex & international cards supported',
    badge: 'Popular',
    speed: 'Instant Auth',
    fee: '₹0 Surcharge',
    ctaHint: 'by Card',
    detailHeadline: 'Prioritized first inside Razorpay · Cards',
    detailNote:
      'Opens Razorpay with Card Checkout prioritized for 3D Secure 2.0 OTP verification across Visa, Mastercard, RuPay & Amex.',
    logos: (
      <div className="flex flex-wrap items-center gap-1.5">
        <VisaLogoBadge />
        <MastercardLogoBadge />
        <RuPayLogoBadge />
        <AmexLogoBadge />
      </div>
    ),
  },
  {
    id: 'netbanking',
    razorpayMethod: 'netbanking',
    title: 'NetBanking',
    subtitle: '50+ Indian banks including HDFC, ICICI, SBI & Axis Bank',
    speed: 'Direct Bank',
    fee: 'No Markup',
    ctaHint: 'via NetBanking',
    detailHeadline: 'Prioritized first inside Razorpay · NetBanking',
    detailNote:
      'Opens Razorpay with Indian NetBanking banks prioritized for direct bank portal authentication.',
    logos: (
      <div className="flex flex-wrap items-center gap-1.5">
        <NetBankingLogoBadge name="HDFC" />
        <NetBankingLogoBadge name="ICICI" />
        <NetBankingLogoBadge name="SBI" />
        <NetBankingLogoBadge name="AXIS" />
      </div>
    ),
  },
  {
    id: 'wallet',
    razorpayMethod: 'wallet',
    title: 'Wallets',
    subtitle: 'Amazon Pay, MobiKwik, Freecharge & Airtel Money on Razorpay',
    speed: '1-Click Pay',
    fee: '₹0 Fee',
    ctaHint: 'via Wallet',
    detailHeadline: 'Prioritized first inside Razorpay · Wallets',
    detailNote:
      'Opens Razorpay with Digital Wallets prioritized so you can pay in one click from linked wallet balances.',
    logos: (
      <div className="flex flex-wrap items-center gap-1.5">
        <AmazonPayBadge />
        <MobikwikLogoBadge />
        <FreechargeLogoBadge />
        <AirtelMoneyBadge />
      </div>
    ),
  },
];

const RECURRING_PAYMENT_OPTIONS: PaymentOptionConfig[] = [
  {
    id: 'upi',
    razorpayMethod: 'upi',
    title: 'UPI AutoPay',
    subtitle: 'Recurring mandate via Google Pay, PhonePe, Paytm or BHIM',
    badge: 'Fastest',
    speed: 'Instant Mandate',
    fee: '₹0 Fee',
    ctaHint: 'via UPI AutoPay',
    detailHeadline: 'Prioritized first inside Razorpay · UPI AutoPay',
    detailNote:
      'Opens Razorpay Subscriptions with UPI AutoPay prioritized. Cancel anytime from your dashboard.',
    logos: (
      <div className="flex flex-wrap items-center gap-1.5">
        <GPayLogoBadge />
        <PhonePeLogoBadge />
        <PaytmLogoBadge />
        <BhimLogoBadge />
      </div>
    ),
  },
  {
    id: 'card',
    razorpayMethod: 'card',
    title: 'Cards (AutoPay)',
    subtitle: 'Visa, Mastercard & RuPay recurring standing instructions',
    badge: 'Popular',
    speed: 'Instant Mandate',
    fee: '₹0 Surcharge',
    ctaHint: 'by Card',
    detailHeadline: 'Prioritized first inside Razorpay · Recurring Cards',
    detailNote:
      'Opens Razorpay Subscriptions with tokenized Credit/Debit Card mandate setup prioritized.',
    logos: (
      <div className="flex flex-wrap items-center gap-1.5">
        <VisaLogoBadge />
        <MastercardLogoBadge />
        <RuPayLogoBadge />
      </div>
    ),
  },
  {
    id: 'emandate',
    razorpayMethod: 'emandate',
    title: 'eMandate / Bank NACH',
    subtitle: 'Recurring bank authorization via HDFC, ICICI, SBI & Axis',
    speed: 'Direct Bank',
    fee: 'No Markup',
    ctaHint: 'via eMandate',
    detailHeadline: 'Prioritized first inside Razorpay · Bank eMandate',
    detailNote:
      'Opens Razorpay Subscriptions with NetBanking / Debit Card eMandate prioritized for automated billing.',
    logos: (
      <div className="flex flex-wrap items-center gap-1.5">
        <NetBankingLogoBadge name="HDFC" />
        <NetBankingLogoBadge name="ICICI" />
        <NetBankingLogoBadge name="SBI" />
        <NetBankingLogoBadge name="AXIS" />
      </div>
    ),
  },
];

const CHECKOUT_FAQS = [
  {
    q: 'How fast do my Opportunity Vaults unlock after payment?',
    a: 'Immediately upon payment confirmation. Our server verifies the cryptographic Razorpay signature and unlocks all included vault listings and direct hiring contacts in real time.',
  },
  {
    q: 'Will this plan auto-renew or charge my card/UPI automatically?',
    a: 'For one-time packages and bundle offers, there is zero auto-renewal lock-in—you pay once for your selected term. AutoPay plans clearly state Razorpay Subscription terms and can be cancelled anytime.',
  },
  {
    q: 'What happens if my UPI or bank session fails midway?',
    a: 'No access is charged or locked out. You can immediately retry checkout or switch between UPI, Cards, NetBanking, and Wallets with your discount or offer still preserved.',
  },
];

export default function CheckoutPage() {
  const params = useParams<{ paymentId: string }>();
  const searchParams = useSearchParams();
  const paymentId = params?.paymentId;

  return (
    <GatewaySession
      key={String(paymentId)}
      paymentId={String(paymentId)}
      returnTo={searchParams.get('returnTo') || ''}
    />
  );
}

function GatewaySession({ paymentId, returnTo }: { paymentId: string; returnTo: string }) {
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const successRedirected = useRef(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const redirectAfterSuccess = () => {
    if (successRedirected.current) return;
    successRedirected.current = true;
    redirectTimer.current = setTimeout(() => {
      router.replace(returnTo || '/dashboard');
    }, 2400);
  };
  const navigateNow = (href: string) => {
    if (redirectTimer.current) {
      clearTimeout(redirectTimer.current);
      redirectTimer.current = null;
    }
    router.replace(href);
  };

  const { user, refreshAccess } = useAuth();
  const { currency: displayCurrency, formatPrice: formatDisplayPrice } = useCurrency();
  const [session, setSession] = useState<PaymentSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<Phase>('form');
  const [phaseError, setPhaseError] = useState('');
  const [retrying, setRetrying] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<{
    code: string;
    originalAmount: number;
    discountAmount: number;
    finalAmount: number;
  } | null>(null);
  const [couponStatus, setCouponStatus] = useState<'idle' | 'applying' | 'error'>('idle');
  const [couponError, setCouponError] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<AvailableCoupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [showCoupons, setShowCoupons] = useState(false);

  // Interactive UI states (declared after `phase` to keep state indices 0..3 unchanged)
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>('upi');
  const [selectedVaultIdx, setSelectedVaultIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const loadSession = () => {
    setLoading(true);
    setError('');
    fetchPaymentSession(paymentId)
      .then((s) => {
        setSession(s);
        if (s.status === 'SUCCESS') {
          setPhase('success');
          redirectAfterSuccess();
        } else if (s.status === 'FAILED' || s.cleanupPending) {
          setPhase('failure');
          if (s.cleanupPending) {
            setPhaseError(
              'AutoPay cleanup is pending. Retry to finish cleanup before starting a fresh checkout.',
            );
          } else {
            setPhaseError('This payment session was cancelled or did not complete.');
          }
        } else if (s.status === 'PENDING') {
          setPhase('processing');
          setPhaseError(
            'Payment confirmation is still pending. Access will be activated only after the captured payment is confirmed.',
          );
        } else setPhase('form');
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  const checkPendingStatus = async () => {
    setPhaseError('');
    try {
      const refreshed = await fetchPaymentSession(paymentId);
      setSession(refreshed);
      if (refreshed.status === 'SUCCESS') {
        await refreshAccess();
        setPhase('success');
        redirectAfterSuccess();
        return;
      }
      if (refreshed.status === 'FAILED') {
        setPhase('failure');
        return;
      }
      setPhase('processing');
      setPhaseError(
        'Payment confirmation is still pending. You can check again shortly; access has not been activated yet.',
      );
    } catch (err) {
      setPhase('processing');
      setPhaseError(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadSession();
    return () => {
      if (redirectTimer.current) {
        clearTimeout(redirectTimer.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentId]);

  useEffect(() => {
    if (!session) return;
    if (session.couponCode) {
      setCoupon({
        code: session.couponCode,
        originalAmount: session.originalAmount,
        discountAmount: session.discountAmount,
        finalAmount: session.finalAmount,
      });
    } else {
      setCoupon(null);
    }
  }, [session?.paymentId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const planId = session?.planId;
    if (!planId) return;
    let cancelled = false;
    setCouponsLoading(true);
    fetchAvailableCoupons(planId)
      .then((res) => {
        if (!cancelled) setAvailableCoupons(res.coupons);
      })
      .catch(() => {
        if (!cancelled) setAvailableCoupons([]);
      })
      .finally(() => {
        if (!cancelled) setCouponsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [session?.planId]);

  const applyCoupon = async (raw?: string) => {
    const planId = session?.planId;
    if (!planId) return;
    const code = (raw ?? couponInput).trim();
    if (!code) return;
    setCouponStatus('applying');
    setCouponError('');
    try {
      const res = await validateCoupon(code, planId);
      setCoupon({
        code: res.coupon.code,
        originalAmount: res.originalAmount,
        discountAmount: res.discountAmount,
        finalAmount: res.finalAmount,
      });
      setCouponInput(res.coupon.code);
      setCouponStatus('idle');
      setShowCoupons(false);
    } catch (err) {
      setCoupon(null);
      setCouponStatus('error');
      setCouponError(getCouponErrorMessage(err));
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponInput('');
    setCouponStatus('idle');
    setCouponError('');
    setShowCoupons(false);
  };

  const loadRazorpayScript = () =>
    new Promise<void>((resolve, reject) => {
      if (typeof window !== 'undefined' && (window as any).Razorpay) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Razorpay checkout'));
      document.body.appendChild(script);
    });

  const pay = async () => {
    if (!session || phase === 'processing') return;
    setPhase('processing');
    setPhaseError('');

    try {
      await loadRazorpayScript();

      const desiredCode = coupon?.code ?? '';
      const currentCode = session.couponCode || '';
      const payable = coupon ? coupon.finalAmount : session.finalAmount;

      let orderId = session.orderId;
      let keyId = session.keyId;
      let amount = payable;
      let currency = session.currency;
      let currentPaymentId = session.paymentId;

      if (desiredCode !== currentCode && session.planId) {
        await failPayment(session.paymentId);
        const next = await purchasePlan(
          session.planId,
          session.vaultId ?? undefined,
          desiredCode || undefined,
        );
        orderId = next.orderId || null;
        keyId = next.keyId;
        amount = next.amount;
        currency = next.currency;
        currentPaymentId = next.paymentId;
        setSession((prev) =>
          prev
            ? {
                ...prev,
                paymentId: currentPaymentId,
                orderId,
                keyId,
                amount,
                currency,
                couponCode: desiredCode || null,
                originalAmount: coupon?.originalAmount ?? prev.originalAmount,
                discountAmount: coupon?.discountAmount ?? 0,
                finalAmount: amount,
              }
            : prev,
        );
      }

      if (!(window as any).Razorpay) {
        throw new Error('Failed to load Razorpay checkout');
      }
      if (!orderId && !(session.razorpaySubscriptionId || (session as any).subscriptionId)) {
        throw new Error('Missing payment details');
      }

      const availableOptions = session.recurring ? RECURRING_PAYMENT_OPTIONS : PAYMENT_OPTIONS;
      const chosenOption =
        availableOptions.find((m) => m.id === selectedMethod) ?? availableOptions[0];

      const prefill: Record<string, string> = {};
      if (user?.profile?.fullName) prefill.name = user.profile.fullName;
      if (user?.email) prefill.email = user.email;
      const contact = user?.phone || user?.profile?.phone;
      if (contact) prefill.contact = contact;
      if (
        chosenOption &&
        chosenOption.razorpayMethod !== 'emandate' &&
        prefill.email &&
        prefill.contact
      ) {
        prefill.method = chosenOption.razorpayMethod;
      }

      const displayConfig = chosenOption
        ? {
            display: {
              blocks: {
                preferred: {
                  name: `Preferred · ${chosenOption.title}`,
                  instruments: [{ method: chosenOption.razorpayMethod }],
                },
              },
              sequence: ['block.preferred'],
              preferences: {
                show_default_blocks: true,
              },
            },
          }
        : undefined;

      let checkoutCompleted = false;
      const rzpOptions: any = {
        key: keyId,
        amount: Math.round(amount * 100),
        currency,
        name: 'Gravitas Edge',
        description: `${session.offerTitle ?? session.planName ?? 'Plan'} - ${session.vaultName ?? ''}`,
        ...(orderId ? { order_id: orderId } : {}),
        ...(session.razorpaySubscriptionId || (session as any).subscriptionId
          ? { subscription_id: session.razorpaySubscriptionId || (session as any).subscriptionId }
          : {}),
        ...(Object.keys(prefill).length > 0 ? { prefill } : {}),
        ...(displayConfig ? { config: displayConfig } : {}),
        handler: async (response: any) => {
          checkoutCompleted = true;
          try {
            if (
              !session.recurring &&
              !session.razorpaySubscriptionId &&
              response.razorpay_order_id &&
              response.razorpay_signature
            ) {
              await verifyPayment({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                paymentId: currentPaymentId,
              });
              await refreshAccess();
              setPhase('success');
              redirectAfterSuccess();
            } else if (
              (session.recurring || session.razorpaySubscriptionId) &&
              response.razorpay_subscription_id &&
              response.razorpay_signature
            ) {
              const res = await verifySubscriptionPayment({
                paymentId: currentPaymentId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
              });

              if (res.status === 'SUCCESS') {
                await refreshAccess();
                setPhase('success');
                redirectAfterSuccess();
              } else {
                setPhase('processing');
                let confirmed = false;
                for (let attempt = 0; attempt < 5; attempt++) {
                  await new Promise((resolve) => setTimeout(resolve, 2000));
                  try {
                    const refreshed = await fetchPaymentSession(currentPaymentId);
                    if (refreshed.status === 'SUCCESS') {
                      confirmed = true;
                      await refreshAccess();
                      setPhase('success');
                      redirectAfterSuccess();
                      break;
                    }
                  } catch {
                    // continue polling
                  }
                }
                if (!confirmed) {
                  setPhaseError(
                    'Your mandate was authorized, but Razorpay has not confirmed the payment yet. We will activate access after confirmation.',
                  );
                }
              }
            } else {
              throw new Error('Invalid payment response');
            }
          } catch (err: any) {
            setPhase('failure');
            setPhaseError(getErrorMessage(err));
          }
        },
        modal: {
          ondismiss: async () => {
            if (checkoutCompleted) return;
            setPhase('processing');
            try {
              await cancelCheckout(currentPaymentId, failPayment);
              setSession((prev) => (prev ? { ...prev, status: 'FAILED' } : prev));
              setPhaseError('Checkout was closed before completing payment.');
              setPhase('failure');
            } catch (err) {
              try {
                const refreshed = await fetchPaymentSession(currentPaymentId);
                setSession(refreshed);
                if (refreshed.status === 'SUCCESS') {
                  await refreshAccess();
                  setPhase('success');
                  redirectAfterSuccess();
                  return;
                }
              } catch {
                // Retry must still complete cleanup before purchase.
              }
              setPhaseError(getErrorMessage(err));
              setPhase('failure');
            }
          },
        },
        theme: { color: '#061B36' },
        retry: { enabled: true },
      };
      const rzp = new (window as any).Razorpay(rzpOptions);
      (rzp as any).open();
    } catch (err: any) {
      setPhase('failure');
      setPhaseError(getErrorMessage(err));
    }
  };

  const startOver = async () => {
    if (!session || retrying) return;
    setRetrying(true);
    setPhaseError('');
    try {
      const next = await retryCheckout(session, {
        failPayment,
        purchasePlan,
        purchaseBundleOffer,
      });
      router.replace(
        `/checkout/${next.paymentId}${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`,
      );
    } catch (err) {
      setPhaseError(getErrorMessage(err));
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <Shell backHref="/vaults" backLabel="Back to plans" title="Preparing Checkout">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_430px] xl:grid-cols-[1fr_450px]">
          <div className="space-y-6">
            <Skeleton className="h-56 rounded-3xl" />
            <Skeleton className="h-72 rounded-3xl" />
          </div>
          <Skeleton className="h-[34rem] rounded-3xl" />
        </div>
      </Shell>
    );
  }

  if (error || !session) {
    return (
      <Shell backHref="/vaults" backLabel="Back to plans" title="Checkout Unavailable">
        <div className="mx-auto max-w-xl rounded-3xl border border-[#E9E5DC] bg-white p-6 shadow-sm dark:border-[#1E3557] dark:bg-[#0D2038]">
          <ErrorState message={error || 'Payment session not found'} onRetry={loadSession} />
        </div>
      </Shell>
    );
  }

  const isBundleSession = Boolean(session.offerId || session.kind === 'BUNDLE_OFFER');
  const currency = session.currency;
  const originalAmount = coupon ? coupon.originalAmount : session.originalAmount;
  const discountAmount = coupon ? coupon.discountAmount : session.discountAmount;
  const finalAmount = coupon ? coupon.finalAmount : session.finalAmount;
  const usesCoupon = !isBundleSession && discountAmount > 0;
  const hasBundleDiscount = isBundleSession && discountAmount > 0;
  const savingsPct =
    originalAmount > 0 && discountAmount > 0
      ? Math.round((discountAmount / originalAmount) * 100)
      : 0;
  const includedVaultNames =
    session.vaultNames && session.vaultNames.length > 0
      ? session.vaultNames
      : session.vaultName
        ? [session.vaultName]
        : [];
  const backHref = isBundleSession ? '/bundles' : '/vaults';
  const backLabel = isBundleSession ? 'Back to bundles' : 'Back to plans';
  const displayTitle = session.offerTitle ?? session.planName ?? 'Vault Subscription';

  const forbiddenStates = ['CANCELLED', 'REFUNDED'];
  if (forbiddenStates.includes(session.status)) {
    return (
      <Shell backHref={backHref} backLabel={backLabel} title="Session Expired">
        <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-[#E9E5DC] bg-white p-8 text-center shadow-sm dark:border-[#1E3557] dark:bg-[#0D2038]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-[#D6952F]">
            <ShieldIcon className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
            This payment session can no longer be completed
          </h2>
          <p className="mt-2 text-sm text-[#5B6479] dark:text-[#AEB9D6]">
            Status: <span className="font-semibold">{session.status.toLowerCase()}</span>. Please
            choose an option again to start a fresh checkout.
          </p>
          <div className="mt-6">
            <Button onClick={() => goBackInApp(router, backHref)}>
              {hasPrevPage ? 'Back' : backLabel}
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  const visiblePaymentOptions = session.recurring ? RECURRING_PAYMENT_OPTIONS : PAYMENT_OPTIONS;
  const activeMethod =
    visiblePaymentOptions.find((m) => m.id === selectedMethod) ?? visiblePaymentOptions[0];
  const safeVaultIdx =
    selectedVaultIdx >= 0 && selectedVaultIdx < includedVaultNames.length ? selectedVaultIdx : 0;
  const activeVaultTitle = includedVaultNames[safeVaultIdx] ?? displayTitle ?? 'Opportunity Vault';
  const candidateDisplayName = user?.profile?.fullName || user?.email || 'Verified Candidate';

  return (
    <Shell
      backHref={backHref}
      backLabel={backLabel}
      title={displayTitle}
      subtitle={
        isBundleSession
          ? `Unlock ${includedVaultNames.length} curated Opportunity ${includedVaultNames.length === 1 ? 'Vault' : 'Vaults'} under one unified executive pass.`
          : 'Complete your encrypted checkout to unlock direct hiring manager contacts & verified roles.'
      }
      badgeText={isBundleSession ? 'BUNDLE CHECKOUT · RAZORPAY' : 'EXECUTIVE CHECKOUT · RAZORPAY'}
      durationText={durationLabel(session.durationDays)}
      savingsBadge={savingsPct > 0 ? `Save ${savingsPct}% Today` : undefined}
      currentStep={phase === 'success' ? 3 : 2}
    >
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1fr_430px] xl:grid-cols-[1fr_450px] items-start">
        {/* LEFT COLUMN — INTERACTIVE PASS PREVIEW, PAYMENT METHOD HUB & FAQ */}
        <div className="min-w-0 order-2 lg:order-1 space-y-6">
          {/* SECTION 1 — INTERACTIVE CANDIDATE ACCESS PASS (LinkedIn Premium / Executive Pass style) */}
          <div className="relative overflow-hidden rounded-3xl border border-[#D6952F]/40 bg-gradient-to-br from-[#061B36] via-[#0B2547] to-[#0D2E57] p-6 sm:p-7 text-white shadow-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-[#D6952F]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-10 -bottom-16 h-44 w-44 rounded-full bg-emerald-500/15 blur-3xl"
            />

            <div className="relative flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C27B]/35 bg-[#D6952F]/15 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                  <SparklesIcon className="h-3.5 w-3.5" />
                  <span>Digital Candidate Access Pass</span>
                </div>
                <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                  {activeVaultTitle}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#C9D3EA]">
                  Issued to <span className="font-semibold text-white">{candidateDisplayName}</span>{' '}
                  · {durationLabel(session.durationDays) || 'Full Term'}
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-right backdrop-blur-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#AEB9D6]">
                  Activation
                </p>
                <p className="mt-0.5 flex items-center justify-end gap-1.5 text-xs font-extrabold text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Instant Unlock</span>
                </p>
              </div>
            </div>

            {/* Interactive Vault Selector Pills when multiple vaults are included */}
            {includedVaultNames.length > 0 && (
              <div className="relative mt-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#AEB9D6] mb-2.5">
                  {includedVaultNames.length > 1
                    ? `Click a vault to inspect (${includedVaultNames.length} unlock simultaneously)`
                    : 'Included Opportunity Vault'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {includedVaultNames.map((name, idx) => {
                    const isActive = idx === safeVaultIdx;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setSelectedVaultIdx(idx)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'border-[#F0C27B] bg-[#D6952F]/25 text-white shadow-sm ring-1 ring-[#F0C27B]/40'
                            : 'border-white/15 bg-white/5 text-[#DCE5F5] hover:border-white/30 hover:bg-white/10'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full ${
                            isActive
                              ? 'bg-[#F0C27B] text-[#061B36]'
                              : 'bg-emerald-400/20 text-emerald-300'
                          }`}
                        >
                          <CheckIcon className="h-2.5 w-2.5" />
                        </span>
                        <span>{name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Career Advantage Highlights Grid */}
            <div className="relative mt-5 grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: 'Direct Hiring Contacts',
                  desc: `Unredacted recruiter emails, search partners & hiring leaders inside ${activeVaultTitle}.`,
                },
                {
                  title: 'Pre-Market Role Drops',
                  desc: 'Continuous role refreshes before listings hit public job boards.',
                },
                {
                  title: 'Zero Auto-Renew Surprise',
                  desc: session.recurring
                    ? 'Flexible AutoPay subscription — cancel anytime from your dashboard.'
                    : 'Pure one-time checkout for your full access window.',
                },
                {
                  title: 'Instant Verification',
                  desc: 'Server-verified Razorpay signature grants dashboard access in seconds.',
                },
              ].map((perk) => (
                <div
                  key={perk.title}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition-colors hover:bg-white/[0.07]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#D6952F]/20 text-[#F0C27B]">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">{perk.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#B8C5DF]">{perk.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 2 — INTERACTIVE PAYMENT METHOD HUB WITH LOGOS */}
          <div className="rounded-3xl border border-[#E9E5DC] bg-white p-6 sm:p-7 shadow-sm dark:border-[#1E3557] dark:bg-[#0D2038]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D6952F] dark:text-[#F0C27B]">
                  CHOOSE YOUR PREFERRED PAYMENT METHOD
                </span>
                <h2 className="mt-1 text-lg sm:text-xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
                  Fast, Familiar &amp; Encrypted Checkout
                </h2>
              </div>
              <RazorpayBadge />
            </div>

            {/* Interactive Selectable Method Cards */}
            <div
              className={`mt-5 grid gap-3 sm:grid-cols-2 ${
                visiblePaymentOptions.length === 3 ? 'xl:grid-cols-3' : ''
              }`}
            >
              {visiblePaymentOptions.map((option) => {
                const isSelected = option.id === activeMethod.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedMethod(option.id)}
                    aria-pressed={isSelected}
                    className={`group relative flex flex-col justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#D6952F] bg-[#FFFDF8] shadow-md ring-2 ring-[#D6952F]/20 dark:border-[#F0C27B] dark:bg-[#10294B] dark:ring-[#F0C27B]/20'
                        : 'border-[#E9E5DC] bg-[#FAF8F5]/70 hover:border-[#D6952F]/50 hover:bg-white dark:border-[#1E3557] dark:bg-[#081B33] dark:hover:border-[#D6952F]/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                              isSelected
                                ? 'border-[#D6952F] bg-[#D6952F] text-white'
                                : 'border-[#CBD5E1] bg-white dark:border-[#334155] dark:bg-[#0B1E38]'
                            }`}
                          >
                            {isSelected && <CheckIcon className="h-3 w-3" />}
                          </span>
                          <span className="text-sm font-extrabold text-[#061B36] dark:text-white">
                            {option.title}
                          </span>
                        </div>

                        {option.badge && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              option.badge === 'Fastest'
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-[#D6952F]/15 text-[#9C6424] dark:text-[#F0C27B]'
                            }`}
                          >
                            {option.badge}
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#5B6479] dark:text-[#AEB9D6]">
                        {option.subtitle}
                      </p>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-[#E9E5DC]/80 dark:border-[#1E3557]/80">
                      {option.logos}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Method Interactive Detail Bar */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#D6952F]/30 bg-gradient-to-r from-[#FFFDF7] to-[#FAF5EA] px-4 py-3.5 dark:border-[#D6952F]/25 dark:from-[#0A203E] dark:to-[#081A33]">
              <div className="flex items-start gap-3 min-w-0">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D6952F]/15 text-[#D6952F] dark:text-[#F0C27B]">
                  <BoltIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#061B36] dark:text-white">
                    {activeMethod.detailHeadline}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#5B6479] dark:text-[#AEB9D6]">
                    {activeMethod.detailNote}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                  {activeMethod.speed}
                </span>
                <span className="text-[11px] font-bold text-[#9C6424] dark:text-[#F0C27B]">
                  {activeMethod.fee}
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 3 — INTERACTIVE CANDIDATE REASSURANCE FAQ & REFERENCE */}
          <div className="rounded-3xl border border-[#E9E5DC] bg-white p-6 sm:p-7 shadow-sm dark:border-[#1E3557] dark:bg-[#0D2038]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D6952F] dark:text-[#F0C27B]">
                  BUYER PROTECTION &amp; QUICK ANSWERS
                </span>
                <h2 className="mt-1 text-lg font-extrabold tracking-tight text-[#061B36] dark:text-white">
                  Before You Complete Payment
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[#7E889E] dark:text-slate-400">
                Ref: {(session.orderId ?? session.paymentId).slice(0, 18)}
              </span>
            </div>

            <div className="space-y-2.5">
              {CHECKOUT_FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={item.q}
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? 'border-[#D6952F]/40 bg-[#FAF8F5] dark:border-[#D6952F]/30 dark:bg-[#081B33]'
                        : 'border-[#E9E5DC] bg-white dark:border-[#1E3557] dark:bg-[#0B1E38]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
                    >
                      <span className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white">
                        {item.q}
                      </span>
                      <ChevronDownIcon
                        className={`h-4 w-4 shrink-0 text-[#7E889E] transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#D6952F]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="px-4 pb-3.5 text-xs leading-relaxed text-[#5B6479] dark:text-[#AEB9D6]">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION 4 — MEMBER RATE PROTECTION PROMOTIONAL CARD */}
          <div className="relative overflow-hidden rounded-3xl border border-[#D6952F]/45 bg-gradient-to-br from-[#061B36] via-[#0B2344] to-[#0E2E58] p-6 sm:p-7 text-white shadow-lg">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#D6952F]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 left-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl"
            />

            <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0C27B]/40 bg-[#D6952F]/20 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                    <LockClosedIcon className="h-3 w-3" />
                    <span>Rate Shield Active</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-300 ring-1 ring-emerald-400/25">
                    <SparklesIcon className="h-3 w-3" />
                    <span>Subscriber Benefit</span>
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  Complete This Order to Lock Your Plan Rate
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#C9D3EA]">
                  Once your subscription activates, today&apos;s pricing is grandfathered onto your
                  account—shielding you from upcoming platform fee increases on future continuations.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    'Protected from future price hikes',
                    'Rate stamped on activation',
                    'Zero hidden renewal markups',
                  ].map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs"
                    >
                      <CheckIcon className="h-3 w-3 shrink-0 text-[#F0C27B]" />
                      <span>{perk}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="shrink-0 rounded-2xl border border-[#F0C27B]/35 bg-[#06152B]/75 px-4 py-3.5 text-left sm:min-w-[168px] sm:text-right backdrop-blur-md">
                <div className="flex items-center sm:justify-end gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                  <ShieldIcon className="h-3.5 w-3.5" />
                  <span>Your Locked Rate</span>
                </div>
                <p className="mt-1 text-2xl font-extrabold tracking-tight text-white tabular-nums">
                  {formatDisplayPrice(finalAmount, currency)}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-300">
                  Secured upon payment
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT STICKY COLUMN — MODERN ORDER SUMMARY & PAY CARD */}
        <div className="min-w-0 order-1 lg:order-2 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-3xl border-2 border-[#D6952F]/45 bg-white shadow-2xl dark:border-[#D6952F]/35 dark:bg-[#0D2038]">
            {/* Top Executive Accent Strip */}
            <div className="bg-gradient-to-r from-[#061B36] via-[#0B264A] to-[#061B36] px-6 py-4 text-white">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#F0C27B]">
                    {isBundleSession ? 'BUNDLE ORDER SUMMARY' : 'ORDER SUMMARY'}
                  </span>
                  <h2 className="mt-0.5 truncate text-lg font-extrabold text-white leading-snug">
                    {displayTitle}
                  </h2>
                </div>
                {session.durationDays && (
                  <span className="shrink-0 rounded-full border border-[#F0C27B]/40 bg-[#D6952F]/20 px-3 py-1 text-[11px] font-bold text-[#F0C27B]">
                    {durationLabel(session.durationDays)}
                  </span>
                )}
              </div>

              {savingsPct > 0 && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  <SparklesIcon className="h-3.5 w-3.5" />
                  <span>
                    You save {formatDisplayPrice(discountAmount, currency)} ({savingsPct}% off) on this
                    order
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 sm:p-7">
              {/* Included Vault Pills */}
              {includedVaultNames.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7E889E] dark:text-slate-400">
                    {includedVaultNames.length > 1 ? 'Vaults Unlocking Together' : 'Vault Access'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {includedVaultNames.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E9E5DC] bg-[#FAF8F5] px-2.5 py-1 text-[11.5px] font-bold text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white"
                      >
                        <CheckIcon className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Itemized Price Breakdown */}
              <dl className="mt-4 space-y-2.5 border-t border-[#E9E5DC] pt-4 text-xs sm:text-sm dark:border-[#1E3557]">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#7E889E] dark:text-slate-400">
                    {originalAmount > finalAmount ? 'Regular Value' : 'Plan Subtotal'}
                  </dt>
                  <dd
                    className={`font-bold ${
                      originalAmount > finalAmount
                        ? 'text-[#8A95A5] line-through'
                        : 'text-[#061B36] dark:text-white'
                    }`}
                  >
                    {formatDisplayPrice(originalAmount, currency)}
                  </dd>
                </div>

                {(usesCoupon || hasBundleDiscount) && (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {usesCoupon
                        ? `Coupon (${coupon?.code ?? session.couponCode})`
                        : `Bundle Savings (${savingsPct}%)`}
                    </dt>
                    <dd className="font-bold text-emerald-700 dark:text-emerald-400">
                      −{formatDisplayPrice(discountAmount, currency)}
                    </dd>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[#7E889E] dark:text-slate-400">Platform / Gateway Fee</dt>
                  <dd className="font-bold text-emerald-700 dark:text-emerald-400">FREE</dd>
                </div>
              </dl>

              {/* Coupon Section */}
              {!isBundleSession && (
                <div className="mt-4 rounded-2xl border border-dashed border-[#D6952F]/45 bg-[#FAF8F5] p-3.5 dark:border-[#1E3557] dark:bg-[#081B33]">
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-slate-300">
                      <TagIcon className="h-3.5 w-3.5 text-[#D6952F]" /> Promo Code
                    </p>
                    {coupon && (
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="text-xs font-semibold text-[#5B6479] underline-offset-2 hover:text-[#061B36] hover:underline dark:text-slate-400 cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {coupon ? (
                    <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl bg-emerald-500/10 px-3 py-2">
                      <span className="flex items-center gap-2">
                        <Badge variant="success">{coupon.code}</Badge>
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Applied
                        </span>
                      </span>
                      <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                        −{formatDisplayPrice(coupon.discountAmount, currency)}
                      </span>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex gap-2">
                      <Input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter coupon code"
                        disabled={couponStatus === 'applying'}
                        className="!py-2"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            applyCoupon();
                          }
                        }}
                      />
                      <Button
                        variant="outline"
                        className="shrink-0 !px-4"
                        loading={couponStatus === 'applying'}
                        disabled={!couponInput.trim() || couponStatus === 'applying'}
                        onClick={() => applyCoupon()}
                      >
                        Apply
                      </Button>
                    </div>
                  )}

                  {couponStatus === 'error' && couponError && (
                    <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                      {couponError}
                    </p>
                  )}

                  {availableCoupons.length > 0 && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => setShowCoupons((v) => !v)}
                        aria-expanded={showCoupons}
                        className="flex w-full items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[#9C6424] hover:text-[#061B36] dark:text-[#F0C27B] cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <TagIcon className="h-3.5 w-3.5" /> Available coupons (
                          {availableCoupons.length})
                        </span>
                        <ChevronDownIcon
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            showCoupons ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {showCoupons && (
                        <div className="mt-2 max-h-48 space-y-2 overflow-y-auto pr-1">
                          {availableCoupons.map(({ coupon: available, discountAmount: save }) => {
                            const isApplied = coupon?.code === available.code;
                            const label =
                              available.discountType === 'PERCENTAGE'
                                ? `${available.discountValue}% off`
                                : `${formatDisplayPrice(available.discountValue, currency)} off`;
                            return (
                              <button
                                key={available.id}
                                type="button"
                                onClick={() => applyCoupon(available.code)}
                                disabled={isApplied || couponStatus === 'applying'}
                                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                                  isApplied
                                    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-500/10'
                                    : 'border-[#E9E5DC] bg-white hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#0D2038]'
                                }`}
                              >
                                <span className="min-w-0">
                                  <span className="block truncate text-xs font-bold text-[#061B36] dark:text-white">
                                    {available.code}
                                  </span>
                                  <span className="block truncate text-[11px] text-[#5B6479] dark:text-slate-400">
                                    {available.description || label}
                                  </span>
                                </span>
                                <span className="shrink-0 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                                  {isApplied ? 'Applied' : `Save ${formatDisplayPrice(save, currency)}`}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {couponsLoading && availableCoupons.length === 0 && (
                    <p className="mt-2 flex items-center gap-2 text-[11px] text-[#7E889E]">
                      <Spinner className="h-3 w-3" /> Checking available coupons…
                    </p>
                  )}
                </div>
              )}

              {/* Total Payable Highlight Box */}
              <div className="mt-5 rounded-2xl border border-[#D6952F]/35 bg-gradient-to-br from-[#FFFDF7] to-[#FAF3E4] p-4 dark:border-[#D6952F]/25 dark:from-[#081B33] dark:to-[#0C2545]">
                <div className="flex items-baseline justify-between gap-3">
                  <div>
                    <span className="block text-sm font-extrabold text-[#061B36] dark:text-white">
                      Total Payable
                    </span>
                    <span className="text-[11px] text-[#7E889E] dark:text-slate-400">
                      {session.recurring ? 'AutoPay Mandate' : 'One-time · Inclusive of all taxes'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-3xl font-extrabold tracking-tight text-[#D6952F] dark:text-[#F0C27B]">
                      {formatDisplayPrice(finalAmount, currency)}
                    </span>
                    {displayCurrency !== currency && (
                      <span className="mt-0.5 block text-[11px] font-semibold text-[#5B6479] dark:text-slate-400">
                        Billed in {currency} ({formatMoney(finalAmount, currency)}) via Razorpay
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Pending Settlement Alert */}
              {phase === 'processing' && phaseError && (
                <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  <p className="font-bold">Confirmation in progress</p>
                  <p className="mt-1">{phaseError}</p>
                  <button
                    type="button"
                    onClick={checkPendingStatus}
                    className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#061B36] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0E2B52] cursor-pointer"
                  >
                    Check Status
                  </button>
                </div>
              )}

              {/* Primary Checkout CTA Button */}
              <div className="mt-5 space-y-2.5">
                <Button
                  className="group relative w-full overflow-hidden rounded-xl !bg-gradient-to-r !from-[#D6952F] !via-[#C8943E] !to-[#B37E28] !py-3.5 !text-sm sm:!text-base !font-extrabold !text-white shadow-lg shadow-[#D6952F]/25 transition-all hover:brightness-105 hover:shadow-xl cursor-pointer"
                  onClick={pay}
                  loading={phase === 'processing'}
                  disabled={phase === 'processing'}
                >
                  <span className="btn-shine pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                  {phase === 'processing' ? (
                    'Opening Secure Razorpay…'
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <LockClosedIcon className="h-4 w-4 text-white/95" />
                      <span>
                        Pay {formatDisplayPrice(finalAmount, currency)} {activeMethod.ctaHint}
                      </span>
                      <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  )}
                </Button>

                <button
                  type="button"
                  onClick={async () => {
                    if (session.status === 'CREATED') {
                      await failPayment(session.paymentId).catch(() => undefined);
                    }
                    router.push(returnTo || backHref);
                  }}
                  className="w-full py-1.5 text-center text-xs font-semibold text-[#7E889E] transition-colors hover:text-[#061B36] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  Cancel and return
                </button>
              </div>

              {/* Payment Brand Logos Trust Bar */}
              <div className="mt-4 border-t border-[#E9E5DC] pt-4 dark:border-[#1E3557]">
                <p className="mb-2.5 flex items-center justify-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[#7E889E] dark:text-slate-400">
                  <ShieldIcon className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>All Major Methods Accepted</span>
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <GPayLogoBadge compact />
                  <PhonePeLogoBadge compact />
                  <PaytmLogoBadge compact />
                  <UpiLogoBadge compact />
                  <VisaLogoBadge compact />
                  <MastercardLogoBadge compact />
                  <RuPayLogoBadge compact />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PAYMENT SUCCESS POP-UP MODAL */}
      {phase === 'success' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041122]/80 p-4 backdrop-blur-md animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Payment Successful"
        >
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#D6952F]/40 bg-white text-[#061B36] shadow-2xl dark:border-[#1E3557] dark:bg-[#0B1E38] dark:text-white">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-[#D6952F] to-emerald-500" />
            <div className="px-6 pt-7 pb-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 ring-8 ring-emerald-500/10 dark:text-emerald-400">
                <CheckIcon className="h-8 w-8" />
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <SparklesIcon className="h-3.5 w-3.5" />
                <span>Access Pass Activated</span>
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight">Payment Successful!</h2>
              <p className="mt-1 text-xs sm:text-sm text-[#5B6479] dark:text-[#C9D3EA]">
                Your Opportunity Vault access is now unlocked. Redirecting you shortly…
              </p>

              <div className="mt-5 rounded-2xl border border-[#E9E5DC] bg-[#FAF8F5] p-4 text-left dark:border-[#1E3557] dark:bg-[#08172E]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">{displayTitle}</p>
                    <p className="mt-0.5 text-xs text-[#7E889E] dark:text-slate-400">
                      {durationLabel(session.durationDays)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                      {formatDisplayPrice(finalAmount, currency)}
                    </p>
                    <p className="text-[11px] font-mono text-[#7E889E] dark:text-slate-400">
                      {session.orderId ?? session.paymentId.slice(0, 10)}
                    </p>
                  </div>
                </div>

                {includedVaultNames.length > 0 && (
                  <div className="mt-3 border-t border-[#E9E5DC] pt-3 flex flex-wrap gap-1.5 dark:border-[#1E3557]">
                    {includedVaultNames.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400"
                      >
                        <CheckIcon className="h-3 w-3" />
                        {name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <Button
                  className="group w-full !bg-gradient-to-r !from-[#D6952F] !to-[#B37E28] !py-3 !text-sm !font-bold !text-white"
                  onClick={() => navigateNow(returnTo || '/dashboard')}
                >
                  <span>{returnTo ? 'Go to Unlocked Vaults' : 'Go to My Dashboard'}</span>
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
                <Button variant="outline" className="w-full" onClick={() => navigateNow(backHref)}>
                  {backLabel}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT FAILED POP-UP MODAL */}
      {phase === 'failure' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041122]/80 p-4 backdrop-blur-md animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-label="Payment Failed"
        >
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#E9E5DC] bg-white text-[#061B36] shadow-2xl dark:border-[#1E3557] dark:bg-[#0B1E38] dark:text-white">
            <div className="h-1.5 w-full bg-gradient-to-r from-red-500 via-amber-500 to-red-500" />
            {session.status !== 'FAILED' && !session.cleanupPending && (
              <button
                type="button"
                onClick={() => {
                  setPhase('form');
                  setPhaseError('');
                }}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-lg p-1 text-[#7E889E] hover:bg-slate-100 hover:text-[#061B36] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <CrossIcon className="h-5 w-5" />
              </button>
            )}

            <div className="px-6 pt-7 pb-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-red-600 ring-8 ring-red-500/5 dark:text-red-400">
                <CrossIcon className="h-8 w-8" />
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight">Payment Not Completed</h2>
              <p className="mt-1 text-xs sm:text-sm text-[#5B6479] dark:text-[#C9D3EA]">
                No charge was finalized and your vault access was not activated.
              </p>

              <div className="mt-5 rounded-2xl border border-[#E9E5DC] bg-[#FAF8F5] p-4 text-left dark:border-[#1E3557] dark:bg-[#08172E]">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{displayTitle}</p>
                    <p className="truncate text-xs text-[#7E889E] dark:text-slate-400">
                      {includedVaultNames.join(' + ') || 'Vault Access'}
                    </p>
                  </div>
                  <p className="shrink-0 text-base font-extrabold text-[#061B36] dark:text-[#F0C27B]">
                    {formatDisplayPrice(finalAmount, currency)}
                  </p>
                </div>
              </div>

              {phaseError && (
                <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-left text-xs text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                  {phaseError}
                </p>
              )}

              <p className="mt-3 text-[11px] text-[#7E889E] dark:text-slate-400">
                Tip: If UPI timed out or bank declined, try retrying with Card or another UPI app.
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <Button
                  className="w-full !bg-gradient-to-r !from-[#D6952F] !to-[#B37E28] !py-3 !text-sm !font-bold !text-white"
                  onClick={startOver}
                  loading={retrying}
                >
                  Try Payment Again
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => goBackInApp(router, returnTo || backHref)}
                >
                  {hasPrevPage ? 'Back' : returnTo ? 'Back to Vaults' : backLabel}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}

function Shell({
  children,
  backHref,
  backLabel,
  title,
  subtitle,
  badgeText,
  durationText,
  savingsBadge,
  currentStep = 2,
}: {
  children: React.ReactNode;
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  badgeText?: string;
  durationText?: string;
  savingsBadge?: string;
  currentStep?: 1 | 2 | 3;
}) {
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const steps = [
    { num: 1, label: 'Select Access' },
    { num: 2, label: 'Payment & Review' },
    { num: 3, label: 'Instant Unlock' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 dark:bg-[#07172B] dark:text-slate-100">
      {/* EXECUTIVE HERO HEADER WITH PROGRESS TRACKER */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#061B36] via-[#092244] to-[#0A2645] pb-10 pt-8 text-white isolate sm:pb-12 sm:pt-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#15803D]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-[#D6952F]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.04] bg-[radial-gradient(#FFFFFF_1px,transparent_1px)] [background-size:16px_16px]"
        />

        <div className="relative mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#AEB9D6]">
            <div className="flex items-center gap-1.5">
              <Link href="/" className="text-[#F0C27B] hover:text-white transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href={backHref} className="text-[#F0C27B] hover:text-white transition-colors">
                {backHref === '/bundles' ? 'Bundle Offers' : 'Plans'}
              </Link>
              <span>/</span>
              <span className="text-white/80">Checkout</span>
            </div>

            <Link
              href={backHref}
              onClick={(e) => {
                if (canGoBackInApp()) {
                  e.preventDefault();
                  router.back();
                }
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-[#F0C27B] hover:text-white transition-colors no-underline"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              <span>{hasPrevPage ? 'Back' : backLabel}</span>
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D6952F]/40 bg-[#D6952F]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#F0C27B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F0C27B] animate-pulse" />
                  <span>{badgeText || 'SECURE CHECKOUT · RAZORPAY'}</span>
                </span>
                {durationText && (
                  <span className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/90">
                    {durationText}
                  </span>
                )}
                {savingsBadge && (
                  <span className="inline-flex items-center rounded-full border border-emerald-400/35 bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    {savingsBadge}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl leading-[1.15]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2.5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#C9D3EA]">
                  {subtitle}
                </p>
              )}
            </div>

            {/* 3-Step Visual Progress Stepper */}
            <div className="shrink-0 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 backdrop-blur-sm">
              <div className="flex items-center gap-2 sm:gap-3">
                {steps.map((step, idx) => {
                  const isDone = step.num < currentStep;
                  const isActive = step.num === currentStep;
                  return (
                    <div key={step.num} className="flex items-center gap-2 sm:gap-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold transition-all ${
                            isDone
                              ? 'bg-emerald-500 text-white'
                              : isActive
                                ? 'bg-[#D6952F] text-[#061B36] ring-4 ring-[#D6952F]/25'
                                : 'border border-white/25 bg-white/5 text-white/60'
                          }`}
                        >
                          {isDone ? <CheckIcon className="h-3.5 w-3.5" /> : step.num}
                        </span>
                        <span
                          className={`text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
                            isActive ? 'text-white' : isDone ? 'text-emerald-300' : 'text-white/60'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                      {idx < steps.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={`h-px w-4 sm:w-6 ${
                            isDone ? 'bg-emerald-400/70' : 'bg-white/20'
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN TWO-COLUMN CHECKOUT SECTION */}
      <section className="py-8 sm:py-10">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">{children}</div>
      </section>
    </div>
  );
}
