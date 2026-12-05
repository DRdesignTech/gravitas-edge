'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Alert, useToast } from '@/components/ui';
import { getPasswordError } from '@/lib/password';
import { RecruiterStepNumber, recruiterRegisterPath } from './steps';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s\-().]{7,20}$/;
const WEBSITE_RE = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/\S*)?$/;
const DRAFT_STORAGE_KEY = 'ge_recruiter_reg_draft_v1';

type StepNumber = RecruiterStepNumber;
type CompanyType = 'consultancy' | 'company_recruiter';

interface RecruiterFormData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  companyType: CompanyType | '';
  companyName: string;
  address: string;
  companySize: string;
  companyWebsite: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  companyType?: string;
  companyName?: string;
  address?: string;
  companySize?: string;
  companyWebsite?: string;
  otp?: string;
}

function EyeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
      />
    </svg>
  );
}

function EyeOffIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.58 10.58a2.75 2.75 0 003.84 3.84" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.36 5.43A9.62 9.62 0 0112 5.25c6 0 9.75 6.75 9.75 6.75a17.6 17.6 0 01-3.19 4.03M6.11 6.11A17.7 17.7 0 002.25 12s3.75 6.75 9.75 6.75c1.2 0 2.3-.27 3.29-.69"
      />
    </svg>
  );
}

const COMPANY_SIZE_OPTIONS = [
  '1–10 employees',
  '11–50 employees',
  '51–200 employees',
  '201–500 employees',
  '501–1,000 employees',
  '1,000+ employees',
];

const STEPS: { id: StepNumber; label: string }[] = [
  { id: 1, label: 'Basic Details' },
  { id: 2, label: 'Company Info' },
  { id: 3, label: 'Email OTP' },
];

const TRUST_MESSAGES = [
  '✦ Direct Hiring Contacts • Pre-Market Roles',
  '✦ 6 Segmented Leadership & Specialist Vaults',
  '✦ 0% Placement Commission • Verified Partners',
];

function CheckmarkIcon() {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5EBDC] text-[#C8842D] dark:bg-[#1E3557] dark:text-[#F0C27B]">
      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2.4} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    </span>
  );
}

const inputBaseClass =
  'w-full rounded-xl border bg-white px-3.5 sm:px-4 py-3 text-base sm:text-sm font-medium text-[#061B36] placeholder-[#94A3B8] focus:border-[#061B36] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white transition';

const INITIAL_FORM_DATA: RecruiterFormData = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  companyType: '',
  companyName: '',
  address: '',
  companySize: '',
  companyWebsite: '',
};

interface RecruiterRegistrationContextValue {
  formData: RecruiterFormData;
  setFormData: React.Dispatch<React.SetStateAction<RecruiterFormData>>;
  isSubmitted: boolean;
  setIsSubmitted: (value: boolean) => void;
  hydrated: boolean;
  resetDraft: () => void;
}

const RecruiterRegistrationContext = createContext<RecruiterRegistrationContextValue | undefined>(
  undefined,
);

export function RecruiterRegistrationProvider({ children }: { children: React.ReactNode }) {
  const [formData, setFormData] = useState<RecruiterFormData>(INITIAL_FORM_DATA);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          formData: Omit<RecruiterFormData, 'password' | 'confirmPassword'>;
          isSubmitted: boolean;
        }>;
        if (parsed.formData) {
          setFormData((prev) => ({ ...prev, ...parsed.formData }));
        }
        if (typeof parsed.isSubmitted === 'boolean') {
          setIsSubmitted(parsed.isSubmitted);
        }
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      // Omit passwords from sessionStorage; they live in memory across step routes.
      const { password: _p, confirmPassword: _cp, ...safeFields } = formData;
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({ formData: safeFields, isSubmitted }),
      );
    } catch {
      // ignore storage errors
    }
  }, [formData, isSubmitted, hydrated]);

  const resetDraft = useCallback(() => {
    setFormData(INITIAL_FORM_DATA);
    setIsSubmitted(false);
    try {
      sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  return (
    <RecruiterRegistrationContext.Provider
      value={{ formData, setFormData, isSubmitted, setIsSubmitted, hydrated, resetDraft }}
    >
      {children}
    </RecruiterRegistrationContext.Provider>
  );
}

function useRecruiterRegistrationState(): RecruiterRegistrationContextValue {
  const ctx = useContext(RecruiterRegistrationContext);
  const [fallbackData, setFallbackData] = useState<RecruiterFormData>(INITIAL_FORM_DATA);
  const [fallbackSubmitted, setFallbackSubmitted] = useState(false);
  const noopReset = useCallback(() => {
    setFallbackData(INITIAL_FORM_DATA);
    setFallbackSubmitted(false);
  }, []);
  if (ctx) return ctx;
  return {
    formData: fallbackData,
    setFormData: setFallbackData,
    isSubmitted: fallbackSubmitted,
    setIsSubmitted: setFallbackSubmitted,
    hydrated: true,
    resetDraft: noopReset,
  };
}

export function RecruiterRegisterPage({ step = 1 }: { step?: StepNumber }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { formData, setFormData, isSubmitted, setIsSubmitted, hydrated, resetDraft } =
    useRecruiterRegistrationState();

  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Static OTP state (6 digits)
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [verifying, setVerifying] = useState(false);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Left-column rotating trust strip matching candidate Register page
  const [trustIndex, setTrustIndex] = useState(0);
  const [trustOpacity, setTrustOpacity] = useState(1);

  const hasBasicDetails = Boolean(
    formData.fullName.trim() &&
      EMAIL_RE.test(formData.email.trim()) &&
      PHONE_RE.test(formData.phone.trim()),
  );
  const hasCompanyDetails = Boolean(
    formData.companyType &&
      formData.companyName.trim() &&
      formData.address.trim() &&
      formData.companySize,
  );

  // Guard direct jumps to later step URLs when earlier details are missing.
  useEffect(() => {
    if (!hydrated) return;
    if (step === 2 && !hasBasicDetails) {
      router.replace(recruiterRegisterPath(1));
    } else if (step === 3 && (!hasBasicDetails || !hasCompanyDetails)) {
      router.replace(recruiterRegisterPath(hasBasicDetails ? 2 : 1));
    } else if (step === 4 && !isSubmitted) {
      router.replace(recruiterRegisterPath(1));
    }
  }, [hydrated, step, hasBasicDetails, hasCompanyDetails, isSubmitted, router]);

  useEffect(() => {
    if (step === 3) {
      setResendSeconds((prev) => (prev > 0 ? prev : 30));
      const t = setTimeout(() => otpRefs.current[0]?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [step]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTrustOpacity(0);
      setTimeout(() => {
        setTrustIndex((prev) => (prev + 1) % TRUST_MESSAGES.length);
        setTrustOpacity(1);
      }, 280);
    }, 4200);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const updateField = <K extends keyof RecruiterFormData>(key: K, value: RecruiterFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!formData.email.trim() || !EMAIL_RE.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid work email address.';
    }
    if (!formData.phone.trim() || !PHONE_RE.test(formData.phone.trim())) {
      nextErrors.phone = 'Please enter a valid contact phone number.';
    }
    const passwordError = getPasswordError(formData.password);
    if (passwordError) {
      nextErrors.password = passwordError;
    }
    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    router.push(recruiterRegisterPath(2));
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!formData.companyType) {
      nextErrors.companyType = 'Please select whether you represent a consultancy or company.';
    }
    if (!formData.companyName.trim() || formData.companyName.trim().length < 2) {
      nextErrors.companyName = 'Please enter your organization or firm name.';
    }
    if (!formData.address.trim() || formData.address.trim().length < 5) {
      nextErrors.address = 'Please enter your office address.';
    }
    if (!formData.companySize) {
      nextErrors.companySize = 'Please select your organization size.';
    }
    if (formData.companyWebsite.trim() && !WEBSITE_RE.test(formData.companyWebsite.trim())) {
      nextErrors.companyWebsite = 'Please enter a valid website URL (e.g. https://company.com).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setOtpDigits(['', '', '', '', '', '']);
    setResendSeconds(30);
    showToast(`Verification code sent to ${formData.email.trim()}.`, 'success');
    router.push(recruiterRegisterPath(3));
  };

  const handleOtpChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (errors.otp) setErrors((prev) => ({ ...prev, otp: undefined }));

    if (cleaned.length > 1) {
      // Handle pasted 6-digit string
      const next = [...otpDigits];
      cleaned
        .slice(0, 6)
        .split('')
        .forEach((ch, offset) => {
          if (index + offset < 6) next[index + offset] = ch;
        });
      setOtpDigits(next);
      const focusIdx = Math.min(index + cleaned.length, 5);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = cleaned;
    setOtpDigits(next);
    if (cleaned && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOtp = () => {
    if (resendSeconds > 0) return;
    setOtpDigits(['', '', '', '', '', '']);
    setErrors((prev) => ({ ...prev, otp: undefined }));
    setResendSeconds(30);
    showToast(`A new verification code has been dispatched to ${formData.email.trim()}.`, 'info');
    otpRefs.current[0]?.focus();
  };

  const handleStep3Verify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== 6) {
      setErrors({ otp: 'Please enter the 6-digit verification code sent to your email.' });
      return;
    }

    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      setIsSubmitted(true);
      showToast('Email verified. Your recruiter onboarding request has been submitted.', 'success');
      router.replace(recruiterRegisterPath(4));
    }, 350);
  };

  if (step === 4) {
    return (
      <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden bg-gradient-to-b from-[#FAF8F5] via-[#FFF9F0] to-[#FBF1E1] dark:from-[#06142A] dark:via-[#081A33] dark:to-[#0C203D] flex items-center justify-center px-4 py-12 sm:py-16">
        {/* Subtle full-width organic background waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 sm:h-64 w-full text-[#F5E6CD]/75 dark:text-[#D6952F]/10"
        >
          <path
            fill="currentColor"
            d="M0,192L80,181.3C160,171,320,149,480,165.3C640,181,800,235,960,234.7C1120,235,1280,181,1360,154.7L1440,128L1440,320L0,320Z"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-48 w-full text-[#EED3A8]/55 dark:text-[#F0C27B]/10"
        >
          <path
            fill="currentColor"
            d="M0,256L96,240C192,224,384,192,576,197.3C768,203,960,245,1152,250.7C1344,256,1440,224,1440,224L1440,320L0,320Z"
          />
        </svg>

        <div className="relative z-10 mx-auto w-full max-w-[600px] text-center">
          {/* Custom Vector Illustration */}
          <div className="mx-auto mb-5 w-60 sm:w-64 select-none">
            <svg viewBox="0 0 280 175" fill="none" className="w-full h-auto">
              <defs>
                <radialGradient id="haloGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.22" />
                  <stop offset="70%" stopColor="#10B981" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="badgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>

              {/* Soft ambient mint glow */}
              <circle cx="132" cy="88" r="68" fill="url(#haloGrad)" />

              {/* Top starburst lines */}
              <path
                d="M120 26L117 17M132 23V12M144 26L147 17"
                stroke="#10B981"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Curved dashed flight path */}
              <path
                d="M78 124C102 152 172 154 220 105"
                stroke="#94A3B8"
                strokeOpacity="0.55"
                strokeWidth="2"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />

              {/* Main circular white rim + emerald check badge */}
              <circle cx="132" cy="88" r="42" fill="#FFFFFF" fillOpacity="0.95" />
              <circle cx="132" cy="88" r="32" fill="url(#badgeGrad)" />
              <path
                d="M119.5 88.5L128 97L146 79"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Tilted envelope accent top-right */}
              <g transform="translate(174 36) rotate(12)">
                <rect
                  x="0"
                  y="0"
                  width="46"
                  height="32"
                  rx="6"
                  fill="#EEF2FF"
                  stroke="#93C5FD"
                  strokeWidth="2"
                />
                <path
                  d="M3 5L23 20L43 5"
                  stroke="#60A5FA"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              {/* Motion ticks near envelope */}
              <path
                d="M227 56L234 52M229 66L237 66M225 74L232 78"
                stroke="#60A5FA"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Paper plane at end of flight arc */}
              <path
                d="M225 96L247 88L235 110L231 101L225 96Z"
                fill="#10B981"
                stroke="#059669"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />

              {/* Floating sparkles */}
              <path d="M58 58L60.5 64.5L67 67L60.5 69.5L58 76L55.5 69.5L49 67L55.5 64.5Z" fill="#34D399" />
              <circle cx="48" cy="96" r="3.5" fill="#93C5FD" />
              <path d="M250 132L252 137L257 139L252 141L250 146L248 141L243 139L248 137Z" fill="#818CF8" />
              <circle cx="88" cy="144" r="2.5" fill="#34D399" />
            </svg>
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#061B36] dark:text-white">
            Recruiter profile under review
          </h1>

          <p className="mt-3.5 mx-auto max-w-lg text-sm sm:text-base leading-relaxed text-[#475569] dark:text-slate-300">
            Thank you for completing your recruiter application. Our verification team is currently
            reviewing your organization credentials — once approved, an activation notice will be
            sent to
          </p>

          {/* Email Pill */}
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-2 text-sm font-bold text-[#061B36] shadow-xs dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-white">
            <svg
              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
              />
            </svg>
            <span className="break-all">{formData.email}</span>
          </div>

          {/* Single Centered Primary Button */}
          <div className="mt-8">
            <Link
              href="/recruiter/landing"
              onClick={resetDraft}
              className="inline-flex items-center justify-center gap-3 whitespace-nowrap rounded-xl bg-[#041A3B] hover:bg-[#0C2A57] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] px-7 py-3.5 text-sm font-bold text-white dark:text-[#070C1B] shadow-[0_14px_28px_-10px_rgba(4,26,59,0.45)] transition no-underline"
            >
              <svg className="h-4 w-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M9.293 2.293a1 1 0 011.414 0l7 7A1 1 0 0117 11h-1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-3a1 1 0 00-1-1H9a1 1 0 00-1 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-6H3a1 1 0 01-.707-1.707l7-7z"
                  clipRule="evenodd"
                />
              </svg>
              <span>Back to Recruiter Home</span>
              <span className="text-[#F0C27B] dark:text-[#070C1B]">→</span>
            </Link>
          </div>

          {/* Subtle Bottom Note with Flanking Hairlines */}
          <div className="mt-10 mx-auto max-w-md flex items-center gap-3 text-xs font-medium text-[#64748B] dark:text-slate-400">
            <div className="h-px flex-1 bg-[#E6DEC9] dark:bg-white/10" />
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <svg
                className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>We&apos;ll be in touch soon!</span>
            </span>
            <div className="h-px flex-1 bg-[#E6DEC9] dark:bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#06142A] text-[#1A2236] dark:text-[#EAEFFB]">
      <div className="mx-auto max-w-[1200px] px-4 pt-4 pb-10 sm:px-6 sm:pt-6 sm:pb-16 lg:px-8 lg:pt-6 lg:pb-20">
        {/* Breadcrumb */}
        <div className="mb-4 sm:mb-5 flex items-center gap-2 text-xs text-[#5B6479] dark:text-slate-400">
          <Link href="/recruiter/landing" className="hover:text-[#C8842D] transition-colors">
            Recruiter Portal
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#061B36] dark:text-white">
            Recruiter Registration
          </span>
        </div>

        {/* 2-Column Layout matching candidate Register page */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-14 items-start">
          {/* LEFT COLUMN: EDITORIAL OVERVIEW & PROOF CARD */}
          <div className="hidden lg:block lg:col-span-6 space-y-6 lg:sticky lg:top-24 self-start">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C8842D] dark:text-[#F0C27B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8842D]" />
                EMPLOYER &amp; AGENCY ONBOARDING
              </div>
              <h1 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#061B36] dark:text-white leading-[1.12] tracking-tight">
                Hire Directly.<br />
                <span className="text-[#C8842D] dark:text-[#F0C27B] italic font-medium">
                  Reach Vetted Talent.
                </span>
              </h1>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5B6479] dark:text-slate-300 max-w-lg">
                Onboard your company or recruitment practice to publish open mandates straight into
                segmented Opportunity Vaults with zero placement fees.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5">
                <CheckmarkIcon />
                <div>
                  <h3 className="text-sm font-bold text-[#061B36] dark:text-white">
                    Verified Employer &amp; Agency Desk
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400 leading-relaxed">
                    Every recruiter profile is screened before activation to maintain candidate trust
                    across India, UAE, and global corridors.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckmarkIcon />
                <div>
                  <h3 className="text-sm font-bold text-[#061B36] dark:text-white">
                    6 Segmented Talent Vaults
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400 leading-relaxed">
                    Route roles to Early Career, Management, Leadership, Executive, Remote, or GCC
                    candidate pools based on seniority.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <CheckmarkIcon />
                <div>
                  <h3 className="text-sm font-bold text-[#061B36] dark:text-white">
                    Free Mandate Publishing
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400 leading-relaxed">
                    No employer subscription plans or commission cuts—publish roles directly to
                    active subscribers.
                  </p>
                </div>
              </div>
            </div>

            {/* Skyline Proof Card matching Register page */}
            <div className="relative overflow-hidden rounded-2xl bg-[#070C1B] text-white p-6 border border-[#D4AF37]/30 shadow-xl select-none">
              <img
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85"
                alt="Corporate skyline"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-35 mix-blend-luminosity pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-[#070C1B]/95 via-[#0B132B]/85 to-[#2B210B]/85 pointer-events-none" />
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#C59B27] via-[#E8D08B] to-transparent pointer-events-none" />

              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Recruiter Access Network
                  </p>
                  <p className="font-serif text-2xl font-bold text-white mt-0.5">
                    24+ <span className="text-xs font-sans font-medium text-[#E8D08B]">Global Hiring Hubs</span>
                  </p>
                </div>
                <div className="flex -space-x-2">
                  <span className="w-8 h-8 rounded-full bg-[#131F40] border border-[#D4AF37]/50 flex items-center justify-center text-xs font-bold text-[#E8D08B]">
                    IN
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#131F40] border border-[#D4AF37]/50 flex items-center justify-center text-xs font-bold text-[#E8D08B]">
                    AE
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#131F40] border border-[#D4AF37]/50 flex items-center justify-center text-xs font-bold text-[#E8D08B]">
                    GL
                  </span>
                </div>
              </div>

              <div className="relative z-10 mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                <span
                  style={{ opacity: trustOpacity, transition: 'opacity 0.28s ease' }}
                  className="font-medium text-[#E8D08B]"
                >
                  {TRUST_MESSAGES[trustIndex]}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                  Recruiters
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: MULTI-STEP REGISTRATION CARD */}
          <div className="lg:col-span-6 w-full max-w-[540px] sm:max-w-[580px] lg:max-w-none mx-auto">
            {/* Compact Mobile/Tablet Heading */}
            <div className="lg:hidden mb-4 sm:mb-5 text-center sm:text-left">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#C8842D] dark:text-[#F0C27B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C8842D]" />
                EMPLOYER &amp; AGENCY ONBOARDING
              </div>
              <h1 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#061B36] dark:text-white leading-tight tracking-tight">
                Recruiter <span className="text-[#C8842D] dark:text-[#F0C27B] italic font-medium">Registration</span>
              </h1>
            </div>

            <div className="rounded-2xl sm:rounded-[2rem] border border-[#E9E5DC] bg-white p-5 sm:p-8 lg:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.06)] dark:border-[#1E3557] dark:bg-[#0E2340]">
              {/* Card Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F0EBE1] dark:border-white/10 mb-5">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl lg:text-[26px] font-bold text-[#061B36] dark:text-white tracking-tight">
                    Create recruiter account
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400">
                    Step {step} of 3 — {STEPS.find((s) => s.id === step)?.label}
                  </p>
                </div>
                <Link
                  href="/recruiter/landing#recruiter-login"
                  className="shrink-0 text-xs font-bold text-[#C8842D] hover:text-[#9B641B] dark:text-[#F0C27B] underline underline-offset-4"
                >
                  Already registered? Sign in →
                </Link>
              </div>

              {/* Stepper Bar */}
              <div className="mb-6 grid grid-cols-3 gap-2" aria-label="Registration steps">
                {STEPS.map((item) => {
                  const isActive = step === item.id;
                  const isCompleted = step > item.id;
                  return (
                    <div key={item.id} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          isCompleted
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : isActive
                              ? 'bg-[#061B36] dark:bg-[#D4AF37]'
                              : 'bg-[#E9E5DC] dark:bg-white/10'
                        }`}
                      />
                      <p
                        className={`text-[10px] sm:text-[11px] font-bold truncate ${
                          isActive
                            ? 'text-[#061B36] dark:text-[#F0C27B]'
                            : isCompleted
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-[#94A3B8] dark:text-slate-500'
                        }`}
                      >
                        {item.id}. {item.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* STEP 1: BASIC DETAILS */}
              {step === 1 && (
                <form onSubmit={handleStep1Next} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="recruiterRegName"
                      className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                    >
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="recruiterRegName"
                      type="text"
                      autoComplete="name"
                      value={formData.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="Ananya Sharma"
                      className={`${inputBaseClass} ${
                        errors.fullName
                          ? 'border-rose-500 bg-rose-50/20'
                          : 'border-[#CBD5E1] dark:border-white/15'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="recruiterRegEmail"
                      className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                    >
                      Official / Work Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="recruiterRegEmail"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="ananya@company.com"
                      className={`${inputBaseClass} ${
                        errors.email
                          ? 'border-rose-500 bg-rose-50/20'
                          : 'border-[#CBD5E1] dark:border-white/15'
                      }`}
                    />
                    {errors.email && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="recruiterRegPhone"
                      className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                    >
                      Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="recruiterRegPhone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      value={formData.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className={`${inputBaseClass} ${
                        errors.phone
                          ? 'border-rose-500 bg-rose-50/20'
                          : 'border-[#CBD5E1] dark:border-white/15'
                      }`}
                    />
                    {errors.phone && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="recruiterRegPassword"
                      className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                    >
                      Create Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="recruiterRegPassword"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData.password}
                        onChange={(e) => {
                          updateField('password', e.target.value);
                          if (errors.confirmPassword) {
                            setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                          }
                        }}
                        placeholder="Min. 8 characters with number & symbol"
                        className={`${inputBaseClass} pr-11 ${
                          errors.password
                            ? 'border-rose-500 bg-rose-50/20'
                            : 'border-[#CBD5E1] dark:border-white/15'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                      >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.password}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="recruiterRegConfirmPassword"
                      className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                    >
                      Confirm Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="recruiterRegConfirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={formData.confirmPassword}
                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                        placeholder="Re-enter your password"
                        className={`${inputBaseClass} pr-11 ${
                          errors.confirmPassword
                            ? 'border-rose-500 bg-rose-50/20'
                            : 'border-[#CBD5E1] dark:border-white/15'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        aria-label="Toggle confirm password visibility"
                        className="absolute inset-y-0 right-0 px-3.5 flex items-center text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                      >
                        {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-2 py-3.5 px-4 rounded-xl bg-[#061B36] hover:bg-[#10243E] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] text-white dark:text-[#070C1B] font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <span>Continue to Company Details</span>
                    <span className="text-[#D4AF37] dark:text-[#070C1B] font-bold">→</span>
                  </button>
                </form>
              )}

              {/* STEP 2: ORGANIZATION / COMPANY DETAILS */}
              {step === 2 && (
                <form onSubmit={handleStep2Next} className="space-y-4" noValidate>
                  {/* Company Type */}
                  <div>
                    <span className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-2">
                      Recruiter / Organization Type <span className="text-rose-500">*</span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => updateField('companyType', 'consultancy')}
                        className={`text-left rounded-xl border p-3.5 transition cursor-pointer ${
                          formData.companyType === 'consultancy'
                            ? 'border-[#061B36] bg-[#FAF8F5] ring-1 ring-[#061B36] dark:border-[#D4AF37] dark:bg-[#081B33] dark:ring-[#D4AF37]'
                            : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8] dark:border-[#1E3557] dark:bg-[#081B33]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#061B36] dark:text-white">
                          Consultancy
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                          Staffing agency or executive search firm hiring for clients
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateField('companyType', 'company_recruiter')}
                        className={`text-left rounded-xl border p-3.5 transition cursor-pointer ${
                          formData.companyType === 'company_recruiter'
                            ? 'border-[#061B36] bg-[#FAF8F5] ring-1 ring-[#061B36] dark:border-[#D4AF37] dark:bg-[#081B33] dark:ring-[#D4AF37]'
                            : 'border-[#CBD5E1] bg-white hover:border-[#94A3B8] dark:border-[#1E3557] dark:bg-[#081B33]'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#061B36] dark:text-white">
                          Company Recruiter
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                          In-house HR or talent acquisition hiring for your own company
                        </p>
                      </button>
                    </div>
                    {errors.companyType && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">
                        {errors.companyType}
                      </p>
                    )}
                  </div>

                  {/* Company Name */}
                  <div>
                    <label
                      htmlFor="recruiterRegCompanyName"
                      className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                    >
                      Company / Firm Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="recruiterRegCompanyName"
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => updateField('companyName', e.target.value)}
                      placeholder={
                        formData.companyType === 'consultancy'
                          ? 'Apex Search Partners LLP'
                          : 'Meridian Systems Pvt. Ltd.'
                      }
                      className={`${inputBaseClass} ${
                        errors.companyName
                          ? 'border-rose-500 bg-rose-50/20'
                          : 'border-[#CBD5E1] dark:border-white/15'
                      }`}
                    />
                    {errors.companyName && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">
                        {errors.companyName}
                      </p>
                    )}
                  </div>

                  {/* Address */}
                  <div>
                    <label
                      htmlFor="recruiterRegAddress"
                      className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                    >
                      Office Address <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="recruiterRegAddress"
                      rows={2}
                      value={formData.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      placeholder="Tower B, Cyber Hub, Gurugram, Haryana 122002"
                      className={`${inputBaseClass} resize-none ${
                        errors.address
                          ? 'border-rose-500 bg-rose-50/20'
                          : 'border-[#CBD5E1] dark:border-white/15'
                      }`}
                    />
                    {errors.address && (
                      <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.address}</p>
                    )}
                  </div>

                  {/* Size & Optional Website */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="recruiterRegSize"
                        className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                      >
                        Company Size <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="recruiterRegSize"
                        value={formData.companySize}
                        onChange={(e) => updateField('companySize', e.target.value)}
                        className={`${inputBaseClass} ${
                          errors.companySize
                            ? 'border-rose-500 bg-rose-50/20'
                            : 'border-[#CBD5E1] dark:border-white/15'
                        }`}
                      >
                        <option value="">Select headcount</option>
                        {COMPANY_SIZE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      {errors.companySize && (
                        <p className="text-[11px] text-rose-600 font-medium mt-1">
                          {errors.companySize}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="recruiterRegWebsite"
                        className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                      >
                        Company Website{' '}
                        <span className="font-normal text-[#8C9AC0]">(Optional)</span>
                      </label>
                      <input
                        id="recruiterRegWebsite"
                        type="url"
                        value={formData.companyWebsite}
                        onChange={(e) => updateField('companyWebsite', e.target.value)}
                        placeholder="https://company.com"
                        className={`${inputBaseClass} ${
                          errors.companyWebsite
                            ? 'border-rose-500 bg-rose-50/20'
                            : 'border-[#CBD5E1] dark:border-white/15'
                        }`}
                      />
                      {errors.companyWebsite && (
                        <p className="text-[11px] text-rose-600 font-medium mt-1">
                          {errors.companyWebsite}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Step 2 Controls */}
                  <div className="pt-2 flex flex-col-reverse sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => router.push(recruiterRegisterPath(1))}
                      className="sm:w-1/3 py-3 px-4 rounded-xl border border-[#CBD5E1] dark:border-[#1E3557] text-[#061B36] dark:text-slate-200 font-bold text-sm hover:bg-[#FAF8F5] dark:hover:bg-white/5 transition cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      className="sm:w-2/3 py-3.5 px-4 rounded-xl bg-[#061B36] hover:bg-[#10243E] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] text-white dark:text-[#070C1B] font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <span>Send Email OTP</span>
                      <span className="text-[#D4AF37] dark:text-[#070C1B] font-bold">→</span>
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: EMAIL OTP VERIFICATION */}
              {step === 3 && (
                <form onSubmit={handleStep3Verify} className="space-y-5" noValidate>
                  <div className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] p-4 dark:border-[#1E3557] dark:bg-[#081B33]">
                    <p className="text-xs font-semibold text-[#5B6479] dark:text-slate-300 leading-relaxed">
                      We have sent a 6-digit verification code to{' '}
                      <span className="font-bold text-[#061B36] dark:text-white break-all">
                        {formData.email}
                      </span>
                      .
                    </p>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-[#8C9AC0]">
                        Preview mode: enter any 6 digits to verify
                      </span>
                      <button
                        type="button"
                        onClick={() => router.push(recruiterRegisterPath(1))}
                        className="font-bold text-[#C8842D] dark:text-[#F0C27B] hover:underline cursor-pointer"
                      >
                        Change email
                      </button>
                    </div>
                  </div>

                  {errors.otp && (
                    <Alert variant="error" className="text-xs">
                      {errors.otp}
                    </Alert>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-2">
                      Enter 6-Digit Email OTP
                    </label>
                    <div className="grid grid-cols-6 gap-2 sm:gap-3">
                      {otpDigits.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => {
                            otpRefs.current[idx] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          aria-label={`OTP digit ${idx + 1}`}
                          value={digit}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                          className={`h-12 sm:h-14 w-full rounded-xl border bg-white text-center text-base sm:text-lg font-bold text-[#061B36] focus:border-[#061B36] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white transition ${
                            errors.otp
                              ? 'border-rose-500 bg-rose-50/20'
                              : 'border-[#CBD5E1] dark:border-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#5B6479] dark:text-slate-400">
                      Didn&apos;t receive the code?
                    </span>
                    <button
                      type="button"
                      disabled={resendSeconds > 0}
                      onClick={handleResendOtp}
                      className="font-bold text-[#C8842D] dark:text-[#F0C27B] disabled:opacity-50 hover:underline cursor-pointer disabled:cursor-not-allowed"
                    >
                      {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Resend OTP'}
                    </button>
                  </div>

                  <div className="pt-1 flex flex-col-reverse sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={() => router.push(recruiterRegisterPath(2))}
                      className="sm:w-1/3 py-3 px-4 rounded-xl border border-[#CBD5E1] dark:border-[#1E3557] text-[#061B36] dark:text-slate-200 font-bold text-sm hover:bg-[#FAF8F5] dark:hover:bg-white/5 transition cursor-pointer"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={verifying}
                      className="sm:w-2/3 py-3.5 px-4 rounded-xl bg-[#061B36] hover:bg-[#10243E] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] text-white dark:text-[#070C1B] font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
                    >
                      <span>{verifying ? 'Verifying OTP...' : 'Verify OTP & Submit'}</span>
                      {!verifying && (
                        <span className="text-[#D4AF37] dark:text-[#070C1B] font-bold">→</span>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Bottom Security & Support Note */}
              <div className="mt-6 pt-4 border-t border-[#F0EBE1] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8C9AC0]">
                <span className="flex items-center gap-1.5">
                  <svg className="h-3.5 w-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Verified recruiter onboarding
                </span>
                <Link href="/contact" className="hover:text-[#061B36] dark:hover:text-white transition">
                  Need Help?
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
