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
import {
  HiArrowRight,
  HiOutlineArrowDownTray,
  HiOutlineCloudArrowUp,
  HiOutlineLockClosed,
  HiOutlineStar,
} from 'react-icons/hi2';
import { PRIMARY_PILL_ARROW_CLASS, PRIMARY_PILL_CTA_CLASS } from './SectionCta';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx'];

const ACCEPTED_LABEL = `${ALLOWED_EXTENSIONS.map((ext) => ext.replace('.', '').toUpperCase()).join(
  ', ',
)} · up to ${MAX_FILE_SIZE / (1024 * 1024)} MB`;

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

interface ResumeUploadCardProps {
  heading?: string;
  description?: string;
  compact?: boolean;
}

export default function ResumeUploadCard({
  heading = 'Upload Resume',
  compact = false,
}: ResumeUploadCardProps) {
  const { user } = useAuth();
  const { guestToken, guestResume, setGuestResume, clearGuestResume, hydrated } = useGuestResume();
  const { showToast } = useToast();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const extractSeqRef = useRef(0);

  const [file, setFile] = useState<File | null>(null);
  const [compactTab, setCompactTab] = useState<'upload' | 'autofill' | 'search'>('upload');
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
    setCompactTab('upload');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const autoFillFromResume = async (f: File) => {
    const seq = ++extractSeqRef.current;
    setExtractingContact(true);
    setAutoFilled(false);
    try {
      const contact = await extractResumeContact(f);
      if (seq !== extractSeqRef.current) return;
      let filled = false;
      if (contact.fullName) {
        setGuestFullName((prev) => (prev.trim() ? prev : contact.fullName!));
        filled = true;
      }
      if (contact.email) {
        setGuestEmail((prev) => (prev.trim() ? prev : contact.email!));
        filled = true;
      }
      if (contact.phone) {
        setGuestPhone((prev) => (prev.trim() ? prev : contact.phone!));
        filled = true;
      }
      setAutoFilled(filled);
    } catch {
      // Extraction is best-effort — the visitor can still type details manually.
    } finally {
      if (seq === extractSeqRef.current) {
        setExtractingContact(false);
      }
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
    setCompactTab('autofill');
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
      setCompactTab('search');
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
        setCompactTab('search');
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
    setSuccessMessage('');
    setFile(dropped);
    setCompactTab('autofill');
    if (!user && !(replacing && guestToken)) {
      void autoFillFromResume(dropped);
    }
  };

  if (compact) {
    const isCompleted = hydrated && Boolean(successMessage || (canUseExisting && !replacing));
    const stepDone = {
      upload: Boolean(file) || isCompleted,
      autofill: isCompleted,
      search: isCompleted,
    };

    return (
      <div className="h-full rounded-[24px] bg-gradient-to-br from-[#F0D28E] via-[#C8943E] to-[#E6C071] p-[1.5px] shadow-[0_22px_50px_-16px_rgba(6,27,54,0.16),0_10px_28px_-10px_rgba(200,148,62,0.25)]">
        <div className="flex h-full flex-col justify-between rounded-[22.5px] bg-gradient-to-b from-[#FFFFFF] via-[#FFFDF8] to-[#FAF5EA] p-5 sm:p-6 dark:from-[#0E2240] dark:via-[#0C1E38] dark:to-[#08162B]">
          {/* Interactive 3-Step Navigation Pills moving in sync with form state */}
          <div className="mb-4 grid grid-cols-3 gap-2.5">
            {[
              { id: 'upload' as const, label: 'Upload CV', Icon: HiOutlineCloudArrowUp },
              { id: 'autofill' as const, label: 'Auto-Fill', Icon: HiOutlineArrowDownTray },
              { id: 'search' as const, label: 'Search Jobs', Icon: HiOutlineStar },
            ].map(({ id, label, Icon }) => {
              const active = compactTab === id;
              const done = !active && stepDone[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setCompactTab(id)}
                  className={`inline-flex items-center justify-center gap-1.5 truncate rounded-full px-3 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-[#0A2547] to-[#041226] text-white shadow-[0_6px_16px_-6px_rgba(6,27,54,0.45)] dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]'
                      : done
                        ? 'border border-emerald-500/35 bg-emerald-500/10 text-emerald-800 hover:border-emerald-500/60 dark:text-emerald-300'
                        : 'border border-[#EBE3D1] bg-[#F7F4EC] text-[#061B36] hover:border-[#C8943E]/50 dark:border-[#1E3557] dark:bg-[#08172E] dark:text-[#CBD5E1]'
                  }`}
                >
                  {done ? (
                    <span className="text-[11px] font-bold" aria-hidden="true">
                      ✓
                    </span>
                  ) : (
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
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

          {/* Step-Driven Warm Cream Dashed Panel */}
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
            className={`flex flex-1 flex-col justify-center rounded-[18px] border-[1.5px] border-dashed px-5 py-6 sm:px-7 transition-all duration-200 ${
              isDragging
                ? 'border-[#C8943E] bg-[#FDF4DF] shadow-inner dark:bg-[#13294B]'
                : 'border-[#DFC180] bg-gradient-to-r from-[#F9F1DF] via-[#FCF7EC] to-[#FFFEFB] dark:border-[#C8943E]/40 dark:from-[#0B1E38] dark:to-[#081529]'
            }`}
          >
            {/* STEP 1 — UPLOAD CV */}
            {compactTab === 'upload' && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 sm:gap-7">
                {/* Left Stylized Tilted CV Sheet + Soft Floor Shadow + Gold Upload Circle Badge */}
                <div className="relative shrink-0 pt-1 pb-4 pr-3 pl-2">
                  <div className="relative flex h-[132px] w-[106px] -rotate-6 flex-col justify-between rounded-2xl border border-[#EFE5D1] bg-white p-4 shadow-[0_14px_30px_-10px_rgba(6,27,54,0.18)]">
                    <div>
                      <span className="block text-[1.4rem] font-extrabold leading-none tracking-tight text-[#061B36]">
                        CV
                      </span>
                      <span className="mt-1.5 block h-[3px] w-7 rounded-full bg-[#475569]" />
                    </div>
                    <div className="space-y-2 pb-1">
                      <span className="block h-[5px] w-full rounded-full bg-[#CBD5E1]" />
                      <span className="block h-[5px] w-[82%] rounded-full bg-[#CBD5E1]" />
                      <span className="block h-[5px] w-[62%] rounded-full bg-[#E2E8F0]" />
                    </div>
                  </div>
                  {/* Soft floor glow puddle beneath tilted sheet */}
                  <div
                    aria-hidden="true"
                    className="mx-auto mt-2.5 h-2.5 w-24 rounded-full bg-[#DFBE7D]/55 blur-[4px]"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload CV"
                    className="absolute right-0 bottom-4 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-b from-[#F4CA73] to-[#D4972F] text-white shadow-[0_8px_18px_-4px_rgba(212,151,47,0.7)] ring-[3.5px] ring-white/90 transition-transform hover:scale-105 cursor-pointer"
                  >
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2.5}
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 19V5m0 0l-5 5m5-5l5 5"
                      />
                    </svg>
                  </button>
                </div>

                {/* Right Centered Copy + Full-Width Action Trigger matching Reference */}
                <div className="min-w-0 flex-1 text-center">
                  <h3 className="font-serif-heading text-[1.45rem] sm:text-[1.55rem] font-bold leading-snug text-[#061B36] dark:text-white">
                    Upload Your CV
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[260px] text-[13px] leading-snug text-[#475569] dark:text-[#AEB9D6]">
                    {file
                      ? `${file.name} (${formatFileSize(file.size)}) selected — proceed to review your details.`
                      : 'Let our experts find the best opportunities that match your profile.'}
                  </p>

                  {file ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setCompactTab('autofill')}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#E0B35B] bg-gradient-to-b from-[#0A2547] to-[#041226] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-10px_rgba(6,27,54,0.45)] transition-all hover:-translate-y-0.5 cursor-pointer dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]"
                      >
                        <span>Continue to Auto-Fill</span>
                        <HiArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="rounded-full border border-[#C8943E]/60 bg-white px-4 py-2.5 text-xs font-semibold text-[#061B36] hover:bg-[#FAF4E8] cursor-pointer dark:bg-[#08172E] dark:text-[#F0C27B]"
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={submitting}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#E0B35B] bg-gradient-to-b from-[#0A2547] to-[#041226] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_26px_-10px_rgba(6,27,54,0.48)] transition-all hover:-translate-y-0.5 hover:border-[#F0C27B] hover:shadow-[0_16px_30px_-10px_rgba(200,148,62,0.42)] disabled:opacity-60 cursor-pointer dark:from-[#D6952F] dark:to-[#B87D22] dark:text-[#061B36]"
                    >
                      <HiOutlineCloudArrowUp className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>Upload CV</span>
                      <HiArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  )}

                  <div className="mt-2.5 flex flex-col items-center gap-1 text-[11px] font-medium text-[#475569] dark:text-[#AEB9D6]">
                    <span>Supports PDF, DOC, DOCX • Max Size: 5MB</span>
                    {hydrated && canUseExisting && !replacing && (
                      <button
                        type="button"
                        onClick={() => setCompactTab('search')}
                        className="font-bold text-emerald-700 hover:underline cursor-pointer dark:text-emerald-300"
                      >
                        Saved CV Ready ✓
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 — AUTO-FILL FORM STEP */}
            {compactTab === 'autofill' && (
              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Selected CV Status Bar & Auto-Fill Feedback */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DFC798] bg-white/90 px-3.5 py-2.5 dark:border-[#C8943E]/40 dark:bg-[#08172E]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        file ? 'bg-emerald-600 text-white' : 'bg-[#061B36] text-[#F0C27B]'
                      }`}
                    >
                      <DocumentIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#061B36] dark:text-white">
                        {file ? file.name : 'No CV attached yet'}
                      </p>
                      <p className="text-[11px] text-[#475569] dark:text-[#9FB0CC]">
                        {extractingContact
                          ? 'Auto-filling contact details from your CV…'
                          : autoFilled
                            ? 'Contact details auto-filled from CV ✓'
                            : file
                              ? `${formatFileSize(file.size)} · Review & save`
                              : 'Attach a CV to auto-fill your details'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="shrink-0 rounded-full border border-[#C8943E]/60 bg-[#FCF9F1] px-3 py-1 text-[11px] font-bold text-[#9A6719] hover:bg-[#F5E9CE] cursor-pointer dark:bg-[#0C1E38] dark:text-[#F0C27B]"
                  >
                    {file ? 'Change CV' : 'Attach CV'}
                  </button>
                </div>

                {/* Live Fetching Status Banner while keeping inputs unlocked for manual entry */}
                {extractingContact && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center gap-2.5 rounded-xl border border-[#E5C67E] bg-[#FFF8E6] px-3.5 py-2 text-xs font-medium text-[#8E5B13] dark:border-[#D6952F]/40 dark:bg-[#D6952F]/15 dark:text-[#F0C27B]"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 animate-spin text-[#C8943E]"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                      />
                      <path
                        className="opacity-90"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                      />
                    </svg>
                    <span>Fetching data from CV… You can fill or edit manually below.</span>
                  </div>
                )}

                {error && (
                  <Alert variant="error" title="Upload unsuccessful">
                    {error}
                  </Alert>
                )}

                {!user && !(replacing && guestToken) ? (
                  <div className="space-y-2.5">
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Input
                        label="Full Name"
                        autoComplete="name"
                        value={guestFullName}
                        onChange={(e) => setGuestFullName(e.target.value)}
                        placeholder="Alex Morgan"
                        required
                        disabled={submitting}
                      />
                      <Input
                        label="Email Address"
                        type="email"
                        autoComplete="email"
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="alex@company.com"
                        required
                        disabled={submitting}
                      />
                    </div>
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
                ) : (
                  <div className="rounded-xl border border-[#E5DEC9] bg-white/80 px-3.5 py-2.5 text-xs text-[#475569] dark:border-white/10 dark:bg-[#08172E] dark:text-[#CBD5E1]">
                    Submitting as{' '}
                    <strong className="text-[#061B36] dark:text-white">
                      {user?.email || 'existing verified profile'}
                    </strong>
                    . Confirm consent below to save your CV.
                  </div>
                )}

                <label className="flex cursor-pointer items-start gap-2 pt-0.5">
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
                  <span className="text-[11.5px] leading-snug text-[#475569] dark:text-slate-300">
                    I have read the{' '}
                    <Link
                      href="/candidate-resume-notice"
                      className="font-medium text-[#B37C24] underline underline-offset-2 dark:text-[#F0C27B]"
                    >
                      Candidate Resume &amp; Recruitment Consulting Notice
                    </Link>{' '}
                    and consent to confidential opportunity matching.
                  </span>
                </label>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setCompactTab('upload')}
                    className="shrink-0 rounded-full border border-[#DFC798] bg-white px-4 py-2.5 text-xs font-semibold text-[#061B36] hover:bg-[#FAF4E8] cursor-pointer dark:border-white/20 dark:bg-[#08172E] dark:text-white"
                  >
                    ← Back
                  </button>
                  {file ? (
                    <button
                      type="submit"
                      disabled={submitting}
                      className={`flex-1 py-2.5 ${PRIMARY_PILL_CTA_CLASS}`}
                    >
                      <span>{submitting ? 'Saving CV…' : 'Save & Continue'}</span>
                      <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`flex-1 py-2.5 ${PRIMARY_PILL_CTA_CLASS}`}
                    >
                      <span>Attach CV to Continue</span>
                      <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* STEP 3 — LAST STEP: MATCH READY / SEARCH JOBS */}
            {compactTab === 'search' && (
              <div className="flex flex-col items-center text-center py-2">
                {isCompleted ? (
                  <>
                    <CheckBadge />
                    <h3 className="mt-3 font-serif-heading text-xl font-bold text-[#061B36] dark:text-white">
                      Profile Saved &amp; Match Ready
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs sm:text-[13px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
                      {successMessage ||
                        (guestResume
                          ? `${guestResume.originalName} (${formatFileSize(guestResume.fileSize)}) is securely saved for tailored matching.`
                          : 'Your profile is saved and ready for international executive matching.')}
                    </p>
                    <div className="mt-5 flex w-full flex-col sm:flex-row items-center justify-center gap-2.5">
                      <Link
                        href="/opportunities"
                        className={`w-full sm:w-auto px-6 py-2.5 ${PRIMARY_PILL_CTA_CLASS}`}
                      >
                        <span>Explore Matching Jobs</span>
                        <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setSuccessMessage('');
                          setReplacing(true);
                          setFile(null);
                          setCompactTab('upload');
                        }}
                        className="w-full sm:w-auto rounded-full border border-[#C8943E] bg-white px-5 py-2.5 text-xs font-semibold text-[#061B36] shadow-2xs hover:bg-[#FAF4E8] cursor-pointer dark:border-[#C8943E]/60 dark:bg-[#08172E] dark:text-[#F0C27B]"
                      >
                        Replace CV
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#0A2547] to-[#041226] text-[#F0C27B] ring-1 ring-[#C8943E]/40 shadow-sm">
                      <HiOutlineStar className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 font-serif-heading text-xl font-bold text-[#061B36] dark:text-white">
                      Explore Curated Roles
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs sm:text-[13px] leading-relaxed text-[#475569] dark:text-[#AEB9D6]">
                      Upload your CV in Step 1 for automatic profile matching, or search live
                      international roles right away.
                    </p>
                    <div className="mt-5 flex w-full flex-col sm:flex-row items-center justify-center gap-2.5">
                      <Link
                        href="/opportunities"
                        className={`w-full sm:w-auto px-6 py-2.5 ${PRIMARY_PILL_CTA_CLASS}`}
                      >
                        <span>Search Live Jobs</span>
                        <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setCompactTab('upload')}
                        className="w-full sm:w-auto rounded-full border border-[#C8943E] bg-white px-5 py-2.5 text-xs font-semibold text-[#061B36] shadow-2xs hover:bg-[#FAF4E8] cursor-pointer dark:border-[#C8943E]/60 dark:bg-[#08172E] dark:text-[#F0C27B]"
                      >
                        Upload CV First
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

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
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        extractingContact
                          ? 'border border-[#E5C67E] bg-[#FFF8E6] text-[#8E5B13] dark:border-[#D6952F]/40 dark:bg-[#D6952F]/15 dark:text-[#F0C27B]'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {extractingContact && (
                        <svg
                          className="h-3 w-3 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="3"
                          />
                          <path
                            className="opacity-90"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                          />
                        </svg>
                      )}
                      <span>
                        {extractingContact
                          ? 'Fetching data… Type manually anytime'
                          : 'Auto-filled from CV ✓'}
                      </span>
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
              className={`w-full py-3.5 ${PRIMARY_PILL_CTA_CLASS}`}
            >
              <span>
                {submitting
                  ? 'Uploading…'
                  : replacing
                    ? 'Replace Resume'
                    : 'Submit Executive Profile'}
              </span>
              <HiArrowRight className={PRIMARY_PILL_ARROW_CLASS} />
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
