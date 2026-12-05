'use client';

import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { parseApiError } from '@/lib/errors';
import { User } from '@/lib/types';
import { Alert, useToast } from '@/components/ui';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RECRUITER_ROLES = new Set(['RECRUITER', 'EMPLOYER']);

function hasRecruiterRole(roles?: string[] | null): boolean {
  if (!Array.isArray(roles)) return false;
  return roles.some((role) => RECRUITER_ROLES.has(role.toUpperCase()));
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

interface RecruiterLoginCardProps {
  onStartPosting: () => void;
}

export function RecruiterLoginCard({ onStartPosting }: RecruiterLoginCardProps) {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldError, setFieldError] = useState<{ email?: string; password?: string }>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nonRecruiterAttempt, setNonRecruiterAttempt] = useState(false);
  const [loading, setLoading] = useState(false);

  const signedInAsRecruiter = Boolean(user && hasRecruiterRole(user.roles));
  const signedInAsNonRecruiter = Boolean(user && !hasRecruiterRole(user.roles));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setNonRecruiterAttempt(false);

    const nextErrors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_RE.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Please enter your password.';
    }
    setFieldError(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await api.post<{
        accessToken?: string;
        access_token?: string;
        user: User;
      }>('/auth/login', {
        email: trimmedEmail,
        password,
      });

      if (!hasRecruiterRole(res.user?.roles)) {
        // Enforce recruiter-only access before writing any session tokens.
        const msg =
          'Recruiter access only. This account is registered as a candidate or non-recruiter user.';
        setErrorMessage(msg);
        setNonRecruiterAttempt(true);
        showToast(msg, 'error');
        return;
      }

      const accessToken = res.accessToken ?? res.access_token;
      if (!accessToken) {
        throw new Error('Authentication token missing from server response.');
      }

      localStorage.setItem('token', accessToken);
      const enrichedUser = await api.get<User>('/auth/me').catch(() => res.user);
      if (!hasRecruiterRole(enrichedUser.roles)) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        const msg =
          'Recruiter access only. This account is registered as a candidate or non-recruiter user.';
        setErrorMessage(msg);
        setNonRecruiterAttempt(true);
        showToast(msg, 'error');
        return;
      }

      localStorage.setItem('user', JSON.stringify(enrichedUser));
      setUser(enrichedUser);
      setEmail('');
      setPassword('');
      showToast('Welcome back to your Recruiter Desk!', 'success');
    } catch (err) {
      const parsed = parseApiError(err);
      setErrorMessage(parsed.message);
      showToast(parsed.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (signedInAsRecruiter && user) {
    return (
      <div
        id="recruiter-login"
        className="rounded-2xl sm:rounded-[2rem] border border-[#E9E5DC] bg-white p-5 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:border-[#1E3557] dark:bg-[#0E2340]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#F0EBE1] dark:border-white/10 mb-5">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#061B36] dark:text-white tracking-tight">
              {user.profile?.fullName || 'Recruiter Account'}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400 break-all">
              {user.email}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="shrink-0 text-xs font-bold text-rose-600 dark:text-rose-400 underline underline-offset-4 cursor-pointer"
          >
            Sign out
          </button>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={onStartPosting}
            className="w-full py-3.5 px-4 rounded-xl bg-[#061B36] hover:bg-[#10243E] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] text-white dark:text-[#070C1B] font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>Post a Job Free</span>
            <span className="text-[#D4AF37] dark:text-[#070C1B] font-bold">→</span>
          </button>

          <Link
            href="/recruitment-vendor"
            className="w-full py-3 px-4 rounded-xl border border-[#CBD5E1] dark:border-[#1E3557] bg-[#FAF8F5] hover:bg-[#F3ECE0] dark:bg-[#081B33] dark:hover:bg-[#132B4D] text-[#061B36] dark:text-slate-200 font-bold text-sm flex items-center justify-center gap-2 transition no-underline"
          >
            <span>Agency Empanelment &amp; RFPs</span>
            <span className="text-[#C8842D] dark:text-[#F0C27B] font-bold">→</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      id="recruiter-login"
      className="rounded-2xl sm:rounded-[2rem] border border-[#E9E5DC] bg-white p-5 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.18)] dark:border-[#1E3557] dark:bg-[#0E2340]"
    >
      {/* Card Header matching Candidate LoginForm */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 sm:pb-5 border-b border-[#F0EBE1] dark:border-white/10 mb-5">
        <div>
          <h2 className="font-serif text-xl sm:text-2xl lg:text-[26px] font-bold text-[#061B36] dark:text-white tracking-tight">
            Recruiter Sign In
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#5B6479] dark:text-slate-400">
            For verified employers &amp; recruiting partners only.
          </p>
        </div>
        <Link
          href="/recruiter/register"
          className="shrink-0 text-xs font-bold text-[#C8842D] hover:text-[#9B641B] dark:text-[#F0C27B] underline underline-offset-4"
        >
          Register →
        </Link>
      </div>

      {/* Notice if currently signed in as a candidate */}
      {signedInAsNonRecruiter && user && (
        <Alert variant="warning" className="mb-4 text-xs">
          Signed in on candidate portal ({user.email}). Enter recruiter credentials below to switch.
        </Alert>
      )}

      {/* Error Alert */}
      {errorMessage && (
        <Alert variant="error" className="mb-4 text-xs">
          <div className="space-y-2">
            <p>{errorMessage}</p>
            {nonRecruiterAttempt && (
              <div>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#061B36] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#10243E]"
                >
                  Sign in on Candidate Portal →
                </Link>
              </div>
            )}
          </div>
        </Alert>
      )}

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Email Input */}
        <div>
          <label
            htmlFor="recruiterLoginEmail"
            className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
          >
            Official / Work Email
          </label>
          <input
            id="recruiterLoginEmail"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldError.email) setFieldError((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="talent@company.com"
            className={`w-full rounded-xl border bg-white px-3.5 sm:px-4 py-3 text-base sm:text-sm font-medium text-[#061B36] placeholder-[#94A3B8] focus:border-[#061B36] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white transition ${
              fieldError.email
                ? 'border-rose-500 bg-rose-50/20'
                : 'border-[#CBD5E1] dark:border-white/15'
            }`}
          />
          {fieldError.email && (
            <p className="text-[11px] text-rose-600 font-medium mt-1">{fieldError.email}</p>
          )}
        </div>

        {/* Password Input */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="recruiterLoginPassword"
              className="block text-xs font-bold text-[#334155] dark:text-slate-300"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#C8842D] hover:text-[#061B36] dark:text-[#F0C27B] dark:hover:text-white transition"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="recruiterLoginPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldError.password) {
                  setFieldError((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="••••••••••••"
              className={`w-full rounded-xl border bg-white px-3.5 sm:px-4 py-3 pr-11 text-base sm:text-sm font-medium text-[#061B36] placeholder-[#94A3B8] focus:border-[#061B36] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white transition ${
                fieldError.password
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
          {fieldError.password && (
            <p className="text-[11px] text-rose-600 font-medium mt-1">{fieldError.password}</p>
          )}
        </div>

        {/* Keep Me Signed In */}
        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              defaultChecked
              className="h-4 w-4 rounded accent-[#061B36] cursor-pointer"
            />
            <span className="text-xs text-[#5B6479] dark:text-slate-400 font-medium">
              Keep me signed in for 30 days
            </span>
          </label>
        </div>

        {/* Submit Primary CTA */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-xl bg-[#061B36] hover:bg-[#10243E] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] text-white dark:text-[#070C1B] font-bold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin h-4 w-4 text-[#D4AF37] dark:text-[#070C1B]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              <span>Authenticating Recruiter Access...</span>
            </>
          ) : (
            <>
              <span>Sign In as Recruiter</span>
              <span className="text-[#D4AF37] dark:text-[#070C1B] font-bold">→</span>
            </>
          )}
        </button>

        {/* Secondary CTA to Recruiter Registration Page */}
        <Link
          href="/recruiter/register"
          className="w-full py-3 px-4 rounded-xl border border-[#CBD5E1] bg-[#FAF8F5] hover:bg-[#F3ECE0] dark:border-[#1E3557] dark:bg-[#081B33] dark:hover:bg-[#132B4D] text-[#061B36] dark:text-[#F0C27B] font-bold text-sm flex items-center justify-center gap-2 transition no-underline"
        >
          <span>Create Recruiter Account</span>
          <span className="text-[#C8842D] dark:text-[#F0C27B] font-bold">→</span>
        </Link>
      </form>

      {/* Security & Support Note matching Candidate LoginForm */}
      <div className="mt-5 pt-4 border-t border-[#F0EBE1] dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8C9AC0]">
        <span className="flex items-center gap-1.5">
          <svg className="h-3.5 w-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
              clipRule="evenodd"
            />
          </svg>
          Recruiter-only access
        </span>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hover:text-[#061B36] dark:hover:text-white transition">
            Candidate Sign In
          </Link>
          <span>·</span>
          <Link href="/contact" className="hover:text-[#061B36] dark:hover:text-white transition">
            Need Help?
          </Link>
        </div>
      </div>
    </div>
  );
}
