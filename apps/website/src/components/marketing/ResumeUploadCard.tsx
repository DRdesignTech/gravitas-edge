'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useGuestResume } from '@/lib/guest-resume';
import {
  replaceGuestResume,
  uploadResume,
  extractResumeContact,
  GuestResumeResult,
} from '@/lib/services';
import { ApiError } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Alert, Button, Input, useToast } from '@/components/ui';
import { HiOutlineLockClosed } from 'react-icons/hi2';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

const ACCEPTED_LABEL = `${ALLOWED_EXTENSIONS.map((ext) => ext.replace('.', '').toUpperCase()).join(
  ', ',
)} · up to ${MAX_FILE_SIZE / (1024 * 1024)} MB`;

const BENEFITS = ['Better Relevance', 'Upcoming Opportunities', 'For recruiter', 'Always Optional'];

function isValidFile(file: File) {
  const name = file.name.toLowerCase();
  const hasExtension = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));
  if (!hasExtension) return { valid: false as const, message: 'Only PDF, DOC, DOCX are allowed.' };
  if (file.size > MAX_FILE_SIZE)
    return { valid: false as const, message: 'File size must be 5 MB or less.' };
  return { valid: true as const };
}

function formatFileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return bytes + ' bytes';
}

function friendlyError(e: unknown): string {
  const status = e instanceof ApiError ? e.status : undefined;
  return getErrorMessage(e, status);
}

function UploadIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
      />
    </svg>
  );
}

function DocumentIcon({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.6}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M14.25 3.75H6.75A1.5 1.5 0 005.25 5.25v13.5a1.5 1.5 0 001.5 1.5h10.5a1.5 1.5 0 001.5-1.5V7.5l-3.75-3.75z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 3.75V7.5h3.75" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 12.75h7.5M8.25 16.5h4.5" />
    </svg>
  );
}

function CheckBadge() {
  return (
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2.2}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    </span>
  );
}

function BenefitCheck() {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[#8a6524] dark:bg-brand-950 dark:text-brand-300">
      <svg
        className="h-3.5 w-3.5"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2.4}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    </span>
  );
}

interface ResumeUploadCardProps {
  heading?: string;
  description?: string;
  compact?: boolean;
}

export default function ResumeUploadCard({
  heading = 'Upload Resume',
  description = 'Make your profile ready for the right opportunities.',
}: ResumeUploadCardProps) {
  const { user } = useAuth();
  const { guestToken, guestResume, setGuestResume, clearGuestResume, hydrated } = useGuestResume();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');
  const [replacing, setReplacing] = useState(false);
  const [resumeConsent, setResumeConsent] = useState(false);
  const [guestFullName, setGuestFullName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [extractingContact, setExtractingContact] = useState(false);
  const [autoFilled, setAutoFilled] = useState(false);

  const resetForm = () => {
    setFile(null);
    setError('');
    setSuccessMessage('');
    setReplacing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const autoFillFromResume = async (f: File) => {
    setExtractingContact(true);
    setAutoFilled(false);
    try {
      const contact = await extractResumeContact(f);
      let filled = false;
      if (contact.fullName) {
        setGuestFullName(contact.fullName);
        filled = true;
      }
      if (contact.email) {
        setGuestEmail(contact.email);
        filled = true;
      }
      if (contact.phone) {
        setGuestPhone(contact.phone);
        filled = true;
      }
      setAutoFilled(filled);
    } catch {
      // Extraction is best-effort — the visitor can still type details manually.
    } finally {
      setExtractingContact(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const v = isValidFile(f);
    if (!v.valid) {
      showToast(v.message, 'error');
      setFile(null);
      return;
    }
    setFile(f);
    setError('');
    setSuccessMessage('');
    void autoFillFromResume(f);
  };

  const submitGuestUpload = async (f: File, tokenOverride?: string) => {
    setSubmitting(true);
    setError('');
    try {
      if (tokenOverride) {
        const { resume } = await replaceGuestResume(tokenOverride, f);
        const updated = { ...guestResume, ...resume };
        setGuestResume(tokenOverride, updated);
        setSuccessMessage('Resume replaced successfully. Your updated resume has been saved.');
        showToast('Resume replaced', 'success');
      } else {
        const { token, resume } = (await uploadResume(f, {
          fullName: guestFullName.trim(),
          email: guestEmail.trim(),
          phone: guestPhone.trim() || undefined,
        })) as GuestResumeResult;
        setGuestResume(token, resume);
        setSuccessMessage(
          'Resume uploaded successfully. Your resume has been saved. You can continue browsing Gravitas Edge.',
        );
        showToast('Resume uploaded', 'success');
      }
      setFile(null);
      setReplacing(false);
    } catch (e) {
      const status = e instanceof ApiError ? e.status : undefined;
      if (tokenOverride && (status === 404 || status === 410)) {
        // Stored guest token no longer exists server-side — drop it and let
        // the visitor upload fresh (no account/auth required).
        clearGuestResume();
        setReplacing(false);
        setError(
          'Your earlier upload session is no longer available. Please upload your resume again — no account needed.',
        );
      } else {
        setError(friendlyError(e));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || submitting) return;

    const v = isValidFile(file);
    if (!v.valid) {
      showToast(v.message, 'error');
      setFile(null);
      return;
    }

    if (!resumeConsent) {
      setError(
        'Please read and accept the Candidate Resume & Recruitment Consulting Notice before uploading.',
      );
      return;
    }

    if (user) {
      setSubmitting(true);
      setError('');
      try {
        await uploadResume(file);
        setFile(null);
        setSuccessMessage('Resume uploaded successfully. Your resume has been saved.');
        showToast('Resume uploaded', 'success');
      } catch (err) {
        setError(friendlyError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!(replacing && guestToken)) {
      if (!guestFullName.trim() || !guestEmail.trim()) {
        setError('Please enter your full name and email so we can save your resume.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
        setError('Please enter a valid email address.');
        return;
      }
    }

    if (replacing && guestToken) {
      await submitGuestUpload(file, guestToken);
    } else {
      await submitGuestUpload(file);
    }
  };

  const canUseExisting = hydrated && Boolean(guestToken && guestResume);
  const currentStep = successMessage || (canUseExisting && !replacing) ? 3 : file ? 2 : 1;

  const handleDroppedFile = (dropped: File | undefined) => {
    setIsDragging(false);
    if (!dropped || submitting) return;
    const check = isValidFile(dropped);
    if (!check.valid) {
      setError(check.message);
      return;
    }
    setError('');
    setFile(dropped);
    if (!user && !(replacing && guestToken)) {
      void autoFillFromResume(dropped);
    }
  };

  return (
    <div className="flex h-full flex-col justify-between rounded-3xl border border-[#EAE1CF] bg-white p-5 sm:p-6 shadow-[0_18px_45px_-22px_rgba(6,27,54,0.16)] dark:border-[#1E3557] dark:bg-[#0D2038]">
      <div>
        {/* Live 3-Step Readiness Pill Tabs */}
        <div className="mb-4 sm:mb-5 grid grid-cols-3 gap-2">
          {[
            { step: 1, label: '1. Drop CV' },
            { step: 2, label: '2. Auto-Fill' },
            { step: 3, label: '3. Match Ready' },
          ].map((item) => {
            const done = currentStep > item.step;
            const active = currentStep === item.step;
            return (
              <div
                key={item.step}
                className={`truncate rounded-full px-2 sm:px-3 py-2 text-center text-[11px] sm:text-xs transition-all ${
                  done
                    ? 'border border-emerald-500/25 bg-emerald-500/12 font-bold text-emerald-700 dark:text-emerald-300'
                    : active
                      ? 'bg-[#061B36] font-bold text-white shadow-xs dark:bg-[#D6952F] dark:text-[#061B36]'
                      : 'border border-[#EFE8D8] bg-[#FAF8F4] font-medium text-[#5B6479] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-[#8C9AC0]'
                }`}
              >
                {item.label}
              </div>
            );
          })}
        </div>
        {!hydrated && (
          <div className="space-y-3">
            <div className="h-40 w-full rounded-2xl bg-surface-muted" />
            <div className="h-9 w-full rounded-lg bg-surface-muted" />
          </div>
        )}

        {hydrated && successMessage && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <CheckBadge />
              <div>
                <p className="font-semibold text-emerald-800 dark:text-emerald-200">
                  Resume uploaded successfully.
                </p>
                <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-300">
                  {successMessage}
                </p>
              </div>
            </div>
            {canUseExisting && (
              <div className="flex flex-wrap gap-2">
                {!user && (
                  <Link href="/register">
                    <Button type="button" size="sm" variant="primary">
                      Create Free Account →
                    </Button>
                  </Link>
                )}
                <Button type="button" size="sm" variant="outline" onClick={resetForm}>
                  <UploadIcon className="h-4 w-4" />
                  Upload another resume
                </Button>
              </div>
            )}
          </div>
        )}

        {hydrated && !successMessage && canUseExisting && !replacing && (
          <div className="space-y-4">
            <Alert variant="success" title={user ? '' : 'Resume uploaded ✓'}>
              {!user && guestResume && (
                <div className="mt-1 space-y-1">
                  <p className="text-sm font-medium text-content">
                    {guestResume.originalName} · {formatFileSize(guestResume.fileSize)}
                  </p>
                  <p className="text-sm text-content-muted">
                    Your resume is saved and will be available when you continue to checkout or
                    create an account — no need to upload it again.
                  </p>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-3">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setSuccessMessage('You’re all set — your existing resume will be used.');
                    showToast('Using your existing resume', 'success');
                  }}
                >
                  Use Existing Resume
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setReplacing(true);
                    setFile(null);
                  }}
                >
                  Replace Resume
                </Button>
              </div>
            </Alert>
          </div>
        )}

        {hydrated && !successMessage && (!canUseExisting || replacing) && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Compact Horizontal Drag-and-Drop Bar */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (!submitting) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                handleDroppedFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-2xl border border-dashed px-4 py-3.5 transition-all duration-200 ${
                isDragging
                  ? 'scale-[1.01] border-[#D6952F] bg-[#FFF9EC] shadow-md dark:bg-[#13294B]'
                  : file
                    ? 'border-emerald-500/60 bg-emerald-500/[0.06]'
                    : 'border-[#D6C39A] bg-[#FCFBF8] hover:border-[#C8943E] dark:border-[#D6952F]/40 dark:bg-[#08172E]'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-xs ${
                    file ? 'bg-emerald-600 text-white' : 'bg-[#061B36] text-[#F0C27B]'
                  }`}
                >
                  <DocumentIcon className="h-5 w-5" />
                </span>
                <div className="min-w-0 text-left">
                  <p className="truncate text-[15px] font-bold text-[#061B36] dark:text-white">
                    {file ? file.name : isDragging ? 'Drop your resume here…' : heading}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#64748B] dark:text-slate-400">
                    {file
                      ? `${formatFileSize(file.size)} · Ready to submit`
                      : `${ACCEPTED_LABEL} · Drag & drop or browse`}
                  </p>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                disabled={submitting}
                className="sr-only"
                aria-label="Choose resume file (PDF, DOC, DOCX, max 5MB)"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting}
                className="w-full sm:w-auto inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#C8943E]/45 bg-white px-4 py-2 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#C8943E] hover:bg-[#FAF8F4] disabled:opacity-60 cursor-pointer dark:border-[#D6952F]/40 dark:bg-[#0B2243] dark:text-[#F0C27B] dark:hover:bg-[#102E57]"
              >
                <UploadIcon className="h-3.5 w-3.5" />
                <span>{file ? 'Change File' : 'Browse CV'}</span>
              </button>
            </div>

            {error && (
              <Alert variant="error" title="Upload unsuccessful">
                {error}
              </Alert>
            )}

            {!user && !(replacing && guestToken) && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2 border-b border-[#EFE8D8] pb-2 dark:border-white/10">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#475569] dark:text-slate-400">
                    Candidate Contact Details
                  </span>
                  {(extractingContact || autoFilled) && (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      {extractingContact ? 'Extracting from CV…' : 'Auto-filled from CV ✓'}
                    </span>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Input
                    label="Full name"
                    autoComplete="name"
                    value={guestFullName}
                    onChange={(e) => setGuestFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    required
                    disabled={submitting}
                  />
                  <Input
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="alex@company.com"
                    required
                    disabled={submitting}
                  />
                  <Input
                    label="Phone (Optional)"
                    type="tel"
                    autoComplete="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+44 7700 900077"
                    disabled={submitting}
                  />
                </div>
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 pt-0.5">
              <input
                type="checkbox"
                checked={resumeConsent}
                onChange={(e) => {
                  setResumeConsent(e.target.checked);
                  if (e.target.checked) setError('');
                }}
                required
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#D6C39A] accent-[#C8902E]"
              />
              <span className="text-xs leading-relaxed text-[#475569] dark:text-slate-300">
                I have read the{' '}
                <Link
                  href="/candidate-resume-notice"
                  className="font-medium text-[#B37C24] underline underline-offset-2 hover:text-[#D6952F] dark:text-[#F0C27B]"
                >
                  Candidate Resume &amp; Recruitment Consulting Notice
                </Link>{' '}
                and consent to confidential opportunity matching.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D5A345] to-[#C8902E] px-6 py-3.5 text-sm font-bold text-[#061B36] shadow-[0_10px_22px_-10px_rgba(200,144,46,0.55)] transition hover:from-[#E1B155] hover:to-[#D49A37] disabled:opacity-60 cursor-pointer"
            >
              <UploadIcon className="h-4 w-4" />
              <span>
                {submitting
                  ? 'Uploading…'
                  : replacing
                    ? 'Replace Resume'
                    : 'Submit Executive Profile'}
              </span>
            </button>

            {!user && !replacing && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#64748B] dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <HiOutlineLockClosed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Encrypted · Shared only with consent</span>
                </span>
                <span>
                  Have an account?{' '}
                  <Link
                    href="/login"
                    className="font-semibold text-[#B37C24] underline underline-offset-2 hover:text-[#D6952F] dark:text-[#F0C27B]"
                  >
                    Sign In
                  </Link>
                </span>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
