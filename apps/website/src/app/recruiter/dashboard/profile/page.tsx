'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { canGoBackInApp, useCanGoBack } from '@/lib/navigation';
import {
  HiArrowRight,
  HiBolt,
  HiBuildingOffice2,
  HiCheck,
  HiChevronRight,
  HiEnvelope,
  HiGlobeAlt,
  HiMapPin,
  HiPencilSquare,
  HiPhone,
  HiShieldCheck,
  HiUserGroup,
} from 'react-icons/hi2';
import {
  COMPANY_SIZE_OPTIONS,
  RecruiterCompanyProfile,
  VAULT_OPTIONS,
  useRecruiterDashboard,
} from '@/components/recruiter-components/dashboard/recruiter-dashboard-context';
import { useToast } from '@/components/ui';

const inputClass =
  'w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#061B36] placeholder-[#94A3B8] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white transition';

function getCompanyInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'GE';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function RecruiterCompanyProfilePage() {
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const { showToast } = useToast();
  const { profile, updateProfile } = useRecruiterDashboard();

  const [form, setForm] = useState<RecruiterCompanyProfile>(profile);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [activeSection, setActiveSection] = useState('company-identity');

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const setField = <K extends keyof RecruiterCompanyProfile>(
    key: K,
    value: RecruiterCompanyProfile[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const toggleVault = (vault: string) => {
    setForm((prev) => {
      const exists = prev.preferredVaults.includes(vault);
      return {
        ...prev,
        preferredVaults: exists
          ? prev.preferredVaults.filter((v) => v !== vault)
          : [...prev.preferredVaults, vault],
      };
    });
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -84;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const completenessItems = useMemo(
    () => [
      {
        label: 'Organization details',
        done: Boolean(form.companyName.trim() && form.industry.trim() && form.companySize),
        section: 'company-identity',
        weight: 25,
      },
      {
        label: 'Recruiter contact',
        done: Boolean(form.contactName.trim() && form.workEmail.trim() && form.phone.trim()),
        section: 'recruiter-contact',
        weight: 25,
      },
      {
        label: 'Office address & website',
        done: Boolean(form.address.trim() && form.website.trim()),
        section: 'office-location',
        weight: 25,
      },
      {
        label: 'Overview & target vaults',
        done: Boolean(form.about.trim() && form.preferredVaults.length > 0),
        section: 'about-hiring',
        weight: 25,
      },
    ],
    [form],
  );

  const completeness = completenessItems.reduce(
    (acc, item) => acc + (item.done ? item.weight : 0),
    0,
  );

  const initials = getCompanyInitials(form.companyName);
  const isDirty = JSON.stringify(form) !== JSON.stringify(profile);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.companyName.trim()) nextErrors.companyName = 'Company name is required.';
    if (!form.contactName.trim()) nextErrors.contactName = 'Primary contact name is required.';
    if (!form.workEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.workEmail.trim())) {
      nextErrors.workEmail = 'Enter a valid work email.';
    }
    if (!form.phone.trim()) nextErrors.phone = 'Contact phone is required.';
    if (!form.address.trim()) nextErrors.address = 'Office address is required.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('Please fix the highlighted fields.', 'error');
      return;
    }

    updateProfile({
      ...form,
      companyName: form.companyName.trim(),
      contactName: form.contactName.trim(),
      designation: form.designation.trim(),
      industry: form.industry.trim(),
      workEmail: form.workEmail.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      website: form.website.trim(),
      linkedInUrl: form.linkedInUrl.trim(),
      about: form.about.trim(),
    });
    showToast('Company profile updated successfully.', 'success');
  };

  return (
    <form onSubmit={handleSave} className="space-y-5" noValidate>
      {/* 1. Executive Company Profile Header Banner (matching Candidate Profile) */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCE5F2] bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE] to-[#E6EFFB] p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:from-[#0B1F3A] dark:via-[#0D2340] dark:to-[#091A31]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-3/5 opacity-70 dark:opacity-45 bg-cover bg-center [mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)]"
          style={{ backgroundImage: "url('/images/vault_uae_global.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE]/75 to-transparent dark:from-[#0B1F3A] dark:via-[#0D2340]/75 dark:to-transparent"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[#D6952F] bg-gradient-to-tr from-[#061B36] to-[#13325B] text-2xl font-extrabold text-[#F0C27B] shadow-sm">
              {initials}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-sans text-xl sm:text-2xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
                  {form.companyName || 'Company Profile'}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <HiShieldCheck className="h-3.5 w-3.5" />
                  <span>
                    {form.companyType === 'consultancy'
                      ? 'Verified Consultancy'
                      : 'Verified Employer'}
                  </span>
                </span>
                {isDirty && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-300">
                    Unsaved changes
                  </span>
                )}
              </div>

              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#334155] dark:text-slate-200">
                {form.contactName || 'Primary Recruiter'}
                {form.designation ? ` · ${form.designation}` : ''}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4A5568] dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <HiMapPin className="h-3.5 w-3.5 text-[#D6952F]" />
                  <span className="truncate max-w-[240px]">{form.address || 'Office location'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HiUserGroup className="h-3.5 w-3.5 text-[#8C9AC0]" />
                  <span>{form.companySize}</span>
                </span>
                {form.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <HiPhone className="h-3.5 w-3.5 text-[#8C9AC0]" />
                    <span>{form.phone}</span>
                  </span>
                )}
                {form.workEmail && (
                  <span className="inline-flex items-center gap-1.5">
                    <HiEnvelope className="h-3.5 w-3.5 text-[#8C9AC0]" />
                    <span className="truncate max-w-[220px]">{form.workEmail}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] px-4 py-2.5 text-xs font-bold text-[#F0C27B] shadow-2xs transition hover:bg-[#102E57] cursor-pointer"
            >
              <HiCheck className="h-3.5 w-3.5" />
              <span>Save Profile</span>
            </button>
            <Link
              href="/recruiter/dashboard"
              onClick={(e) => {
                if (canGoBackInApp()) {
                  e.preventDefault();
                  router.back();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE3EE] bg-white px-4 py-2.5 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
            >
              <span>{hasPrevPage ? 'Back' : 'Back to Dashboard'}</span>
              <HiChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 2. 2-Column Workspace (4 Sticky Left | 8 Main Profile Modules) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT STICKY COLUMN */}
        <aside className="col-span-12 lg:col-span-4 space-y-5 lg:sticky lg:top-20 self-start">
          {/* Completeness & Readiness Card */}
          <div className="rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#061B36] dark:text-white">
                Profile Completeness
              </span>
              <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                {completeness}%
              </span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  completeness >= 80
                    ? 'bg-emerald-500'
                    : completeness >= 50
                      ? 'bg-[#D6952F]'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${completeness}%` }}
              />
            </div>

            <p className="mt-2.5 text-[11px] leading-relaxed text-[#5B6479] dark:text-slate-400">
              {completeness < 100
                ? 'Complete your organization details to build higher candidate confidence on every published job.'
                : 'Your organization profile is 100% complete and ready for vault publishing.'}
            </p>

            <div className="mt-3.5 space-y-2 border-t border-[#F0EBE1] pt-3 text-[11px] dark:border-[#1E3557]">
              {completenessItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-[#061B36] dark:text-slate-300"
                >
                  <span className="flex items-center gap-1.5">
                    {item.done ? (
                      <HiCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    )}
                    <span>{item.label}</span>
                  </span>
                  {item.done ? (
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">Done</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => scrollToSection(item.section)}
                      className="font-bold text-[#D6952F] underline cursor-pointer"
                    >
                      +{item.weight}%
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Section Navigator */}
          <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <h3 className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#8C9AC0]">
              Profile Sections
            </h3>
            <nav className="space-y-1">
              {[
                { id: 'company-identity', label: 'Company Details', icon: HiBuildingOffice2 },
                { id: 'recruiter-contact', label: 'Recruiter Contact', icon: HiPencilSquare },
                { id: 'office-location', label: 'Address & Website', icon: HiGlobeAlt },
                { id: 'about-hiring', label: 'About & Vaults', icon: HiBolt },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollToSection(id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition text-left cursor-pointer ${
                    activeSection === id
                      ? 'bg-[#FAF8F5] text-[#D6952F] border-l-2 border-[#D6952F] dark:bg-[#152943] dark:text-[#F0C27B]'
                      : 'text-[#5B6479] hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-[#152943]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{label}</span>
                  </span>
                  <HiChevronRight className="h-3 w-3 text-[#8C9AC0]" />
                </button>
              ))}
            </nav>
          </div>

          {/* Navy Employer Partner Spotlight Card */}
          <div className="rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#061B36] to-[#122647] p-5 text-white shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
                <HiBolt className="h-3 w-3 text-[#F0C27B]" />
                <span>Agency Empanelment</span>
              </span>
              <span className="text-[10px] text-slate-400">RVA Portal</span>
            </div>
            <h3 className="font-serif text-base font-bold text-white leading-snug">
              Enterprise Recruitment RFPs &amp; Tenders
            </h3>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
              Representing a staffing consultancy? Explore corporate vendor empanelment opportunities
              across India and GCC.
            </p>
            <Link
              href="/recruitment-vendor"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#D6952F] hover:bg-[#C8842D] px-4 py-2 text-xs font-bold text-[#061B36] transition no-underline"
            >
              <span>Explore RVA Portal</span>
              <HiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>

        {/* RIGHT COLUMN: PROFILE MODULES */}
        <div className="col-span-12 lg:col-span-8 space-y-5">
          {/* Section 1: Organization Identity */}
          <section
            id="company-identity"
            className="scroll-mt-20 rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiBuildingOffice2 className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                  Company Details
                </h2>
                <p className="text-xs text-[#5B6479] dark:text-slate-400">
                  Employer classification, headcount, and primary sector
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <span className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-2">
                  Organization Type
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setField('companyType', 'company_recruiter')}
                    className={`text-left rounded-xl border p-3.5 transition cursor-pointer ${
                      form.companyType === 'company_recruiter'
                        ? 'border-[#061B36] bg-[#FAF8F5] ring-1 ring-[#061B36] dark:border-[#D4AF37] dark:bg-[#081B33] dark:ring-[#D4AF37]'
                        : 'border-[#CBD5E1] bg-white dark:border-[#1E3557] dark:bg-[#081B33]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#061B36] dark:text-white">
                      Company Recruiter
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                      Direct corporate employer hiring for internal teams
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setField('companyType', 'consultancy')}
                    className={`text-left rounded-xl border p-3.5 transition cursor-pointer ${
                      form.companyType === 'consultancy'
                        ? 'border-[#061B36] bg-[#FAF8F5] ring-1 ring-[#061B36] dark:border-[#D4AF37] dark:bg-[#081B33] dark:ring-[#D4AF37]'
                        : 'border-[#CBD5E1] bg-white dark:border-[#1E3557] dark:bg-[#081B33]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#061B36] dark:text-white">Consultancy</p>
                    <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                      Executive search or staffing agency hiring for partner clients
                    </p>
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="profileCompanyName"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Company / Firm Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="profileCompanyName"
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setField('companyName', e.target.value)}
                  className={`${inputClass} ${errors.companyName ? 'border-rose-500' : ''}`}
                />
                {errors.companyName && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">
                    {errors.companyName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profileIndustry"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Primary Industry
                </label>
                <input
                  id="profileIndustry"
                  type="text"
                  value={form.industry}
                  onChange={(e) => setField('industry', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="profileCompanySize"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Company Size
                </label>
                <select
                  id="profileCompanySize"
                  value={form.companySize}
                  onChange={(e) => setField('companySize', e.target.value)}
                  className={inputClass}
                >
                  {COMPANY_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Section 2: Recruiter Contact */}
          <section
            id="recruiter-contact"
            className="scroll-mt-20 rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiPencilSquare className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                  Recruiter Contact
                </h2>
                <p className="text-xs text-[#5B6479] dark:text-slate-400">
                  Verified contact person displayed on direct applications
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="profileContactName"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Primary Contact Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="profileContactName"
                  type="text"
                  value={form.contactName}
                  onChange={(e) => setField('contactName', e.target.value)}
                  className={`${inputClass} ${errors.contactName ? 'border-rose-500' : ''}`}
                />
                {errors.contactName && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">
                    {errors.contactName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profileDesignation"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Designation / Role
                </label>
                <input
                  id="profileDesignation"
                  type="text"
                  value={form.designation}
                  onChange={(e) => setField('designation', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="profileWorkEmail"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Official Work Email <span className="text-rose-500">*</span>
                </label>
                <input
                  id="profileWorkEmail"
                  type="email"
                  value={form.workEmail}
                  onChange={(e) => setField('workEmail', e.target.value)}
                  className={`${inputClass} ${errors.workEmail ? 'border-rose-500' : ''}`}
                />
                {errors.workEmail && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.workEmail}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profilePhone"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  id="profilePhone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className={`${inputClass} ${errors.phone ? 'border-rose-500' : ''}`}
                />
                {errors.phone && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.phone}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section 3: Office Address & Website */}
          <section
            id="office-location"
            className="scroll-mt-20 rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiGlobeAlt className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                  Address &amp; Website
                </h2>
                <p className="text-xs text-[#5B6479] dark:text-slate-400">
                  Registered office location and official company domains
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="profileAddress"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Registered Office Address <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="profileAddress"
                  rows={2}
                  value={form.address}
                  onChange={(e) => setField('address', e.target.value)}
                  className={`${inputClass} resize-none ${errors.address ? 'border-rose-500' : ''}`}
                />
                {errors.address && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.address}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profileWebsite"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Company Website <span className="font-normal text-[#8C9AC0]">(Optional)</span>
                </label>
                <input
                  id="profileWebsite"
                  type="url"
                  value={form.website}
                  onChange={(e) => setField('website', e.target.value)}
                  placeholder="https://company.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="profileLinkedIn"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  LinkedIn Company Page <span className="font-normal text-[#8C9AC0]">(Optional)</span>
                </label>
                <input
                  id="profileLinkedIn"
                  type="url"
                  value={form.linkedInUrl}
                  onChange={(e) => setField('linkedInUrl', e.target.value)}
                  placeholder="https://linkedin.com/company/..."
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* Section 4: About & Preferred Hiring Vaults */}
          <section
            id="about-hiring"
            className="scroll-mt-20 rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiBolt className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                  About &amp; Vaults
                </h2>
                <p className="text-xs text-[#5B6479] dark:text-slate-400">
                  Company overview and talent vaults you hire from most often
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="profileAbout"
                className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
              >
                Company / Practice Overview
              </label>
              <textarea
                id="profileAbout"
                rows={4}
                value={form.about}
                onChange={(e) => setField('about', e.target.value)}
                className={`${inputClass} resize-y`}
              />
            </div>

            <div>
              <span className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-2">
                Primary Opportunity Vaults
              </span>
              <div className="flex flex-wrap gap-2">
                {VAULT_OPTIONS.map((vault) => {
                  const selected = form.preferredVaults.includes(vault);
                  return (
                    <button
                      key={vault}
                      type="button"
                      onClick={() => toggleVault(vault)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        selected
                          ? 'bg-[#061B36] text-[#F0C27B] dark:bg-[#D6952F] dark:text-[#061B36]'
                          : 'border border-[#E9E5DC] bg-[#FAF8F5] text-[#5B6479] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-300'
                      }`}
                    >
                      {selected ? '✓ ' : ''}
                      {vault}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#F0EBE1] dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#5B6479] dark:text-slate-400">
                {isDirty ? 'You have unsaved profile edits.' : 'All profile changes are saved.'}
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#061B36] hover:bg-[#102E57] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] px-6 py-3 text-xs sm:text-sm font-bold text-[#F0C27B] dark:text-[#070C1B] shadow-md transition cursor-pointer"
              >
                <HiCheck className="h-4 w-4" />
                <span>Save Company Profile</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
