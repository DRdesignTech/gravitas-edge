'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { canGoBackInApp, useCanGoBack } from '@/lib/navigation';
import { Country } from 'country-state-city';
import {
  HiArrowLeft,
  HiBanknotes,
  HiBolt,
  HiBriefcase,
  HiBuildingOffice2,
  HiCheck,
  HiCheckCircle,
  HiClock,
  HiDocumentText,
  HiEnvelope,
  HiEye,
  HiGlobeAlt,
  HiMapPin,
  HiPlus,
  HiPlusCircle,
  HiSparkles,
  HiXMark,
} from 'react-icons/hi2';
import {
  RecruiterJobStatus,
  VAULT_OPTIONS,
  useRecruiterDashboard,
} from '@/components/recruiter-components/dashboard/recruiter-dashboard-context';
import { useToast } from '@/components/ui';

const VAULT_META: Record<string, { tag: string; audience: string }> = {
  'Executive Access Vault': { tag: 'CXO / VP', audience: '15+ yrs · Board & C-Suite' },
  'Leadership Access Vault': { tag: 'Directors / Heads', audience: '10–15 yrs · Function Heads' },
  'Management Access Vault': { tag: 'Managers', audience: '5–10 yrs · Mid-Senior Leads' },
  'UAE & Global Access Vault': { tag: 'MENA & Global', audience: 'Dubai, GCC & Cross-Border' },
  'Remote Access Vault': { tag: 'Remote First', audience: 'Distributed Global Talent' },
  'Early Career Access Vault': { tag: '0–5 Years', audience: 'High-Growth Specialists' },
};

const EMPLOYMENT_TYPES = [
  'Full-Time',
  'Contract / Interim',
  'Advisory / Board',
  'Remote Full-Time',
] as const;

const EXPERIENCE_PRESETS = [
  '0–4 years',
  '5–10 years',
  '10–15 years',
  '15+ years',
] as const;

const QUICK_COUNTRIES = [
  'India',
  'United Arab Emirates',
  'Singapore',
  'United Kingdom',
  'United States',
  'Remote / Global',
] as const;

const SUGGESTED_SKILLS = [
  'P&L Ownership',
  'Enterprise SaaS',
  'Cloud Architecture',
  'GCC Expansion',
  'Go-To-Market',
  'Team Scaling',
  'Board Advisory',
  'Product Strategy',
] as const;

const DESCRIPTION_TEMPLATE = `Role Scope & Strategic Mandate:
- Own end-to-end delivery, regional expansion, and cross-functional leadership.

Key Deliverables:
- Partner with executive leadership on quarterly growth and operational KPIs.
- Build and mentor high-performing multidisciplinary teams.

Ideal Pedigree:
- Proven track record scaling similar jobs across high-growth or enterprise environments.`;

const inputClass =
  'w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-base sm:text-sm font-medium text-[#061B36] placeholder-[#94A3B8] focus:border-[#D6952F] focus:outline-none dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white transition';

export default function RecruiterPostJobPage() {
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const { showToast } = useToast();
  const { profile, addJob } = useRecruiterDashboard();

  const [title, setTitle] = useState('');
  const [vaultName, setVaultName] = useState<string>(VAULT_OPTIONS[0]);
  const [employmentType, setEmploymentType] = useState<string>('Full-Time');
  const [location, setLocation] = useState('');
  const [country, setCountry] = useState('India');
  const [experienceRange, setExperienceRange] = useState('10–15 years');
  const [compensation, setCompensation] = useState('');
  const [contactEmail, setContactEmail] = useState(profile.workEmail);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const countryNames = useMemo(() => Country.getAllCountries().map((c) => c.name), []);

  const addSkill = (rawSkill: string) => {
    const clean = rawSkill.trim().replace(/,+$/, '');
    if (!clean) return;
    if (skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkillInput('');
      return;
    }
    if (skills.length >= 10) {
      showToast('You can add up to 10 key skills per role.', 'info');
      return;
    }
    setSkills((prev) => [...prev, clean]);
    setSkillInput('');
  };

  const removeSkill = (target: string) => {
    setSkills((prev) => prev.filter((s) => s !== target));
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const readinessChecks = [
    { label: 'Clear role title added', done: title.trim().length >= 3 },
    { label: 'Target vault selected', done: Boolean(vaultName) },
    { label: 'Location & region set', done: Boolean(location.trim() && country.trim()) },
    { label: 'At least 1 key skill tagged', done: skills.length > 0 },
    { label: 'Role description written', done: description.trim().length >= 20 },
  ];
  const readyCount = readinessChecks.filter((c) => c.done).length;

  const submitJob = (status: RecruiterJobStatus) => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim() || title.trim().length < 3) {
      nextErrors.title = 'Please enter a clear role title (at least 3 characters).';
    }
    if (!location.trim()) {
      nextErrors.location = 'Please enter a city, hub, or Remote.';
    }
    if (!country.trim()) {
      nextErrors.country = 'Please specify country or region.';
    }
    if (!contactEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      nextErrors.contactEmail = 'Please enter a valid recruiter contact email.';
    }
    if (!description.trim() || description.trim().length < 20) {
      nextErrors.description = 'Please write at least 20 characters describing role scope.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      showToast('Please complete the highlighted required fields.', 'error');
      return;
    }

    addJob({
      title: title.trim(),
      company: profile.companyName,
      vaultName,
      location: location.trim(),
      country: country.trim(),
      employmentType,
      experienceRange: experienceRange.trim() || 'Experience flexible',
      compensation: compensation.trim() || 'Competitive Executive Package',
      status,
      contactEmail: contactEmail.trim(),
      skills: skills.length > 0 ? skills : ['Leadership', 'Strategy'],
      description: description.trim(),
    });

    showToast(
      status === 'ACTIVE'
        ? `Published "${title.trim()}" into ${vaultName}.`
        : `Saved "${title.trim()}" to drafts.`,
      'success',
    );
    router.push('/recruiter/dashboard/jobs');
  };

  return (
    <div className="space-y-5">
      {/* Top Studio Header */}
      <section className="relative rounded-3xl border border-[#DCE5F2] bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE] to-[#E6EFFB] p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:from-[#0B1F3A] dark:via-[#0D2340] dark:to-[#091A31]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/recruiter/dashboard"
              onClick={(e) => {
                if (canGoBackInApp()) {
                  e.preventDefault();
                  router.back();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5B6479] hover:text-[#061B36] dark:text-slate-300 dark:hover:text-white no-underline"
            >
              <HiArrowLeft className="h-3.5 w-3.5" />
              <span>{hasPrevPage ? 'Back' : 'Back to Dashboard'}</span>
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <h1 className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
                Post a New Job
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF4E6] border border-[#E8D2AF] px-2.5 py-0.5 text-[11px] font-bold text-[#B37517] dark:bg-[#D6952F]/15 dark:border-[#D6952F]/35 dark:text-[#F0C27B]">
                <HiSparkles className="h-3 w-3" />
                0% Commission · Direct Reach
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#334155] dark:text-slate-300">
              Compose once and route straight to subscribed candidates under{' '}
              <span className="font-bold text-[#061B36] dark:text-white">{profile.companyName}</span>.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/recruiter/dashboard/jobs"
              className="rounded-xl border border-[#DCE3EE] bg-white px-3.5 py-2 text-xs font-bold text-[#061B36] shadow-2xs transition hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white no-underline"
            >
              View Job List
            </Link>
            <button
              type="button"
              onClick={() => submitJob('ACTIVE')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] hover:bg-[#102E57] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] px-4 py-2 text-xs font-bold text-[#F0C27B] dark:text-[#070C1B] shadow-2xs transition cursor-pointer"
            >
              <HiPlusCircle className="h-4 w-4" />
              <span>Publish Job</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main 2-Column Studio Grid */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitJob('ACTIVE');
        }}
        className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start"
        noValidate
      >
        {/* LEFT COLUMN: STRUCTURED FORM SECTIONS */}
        <div className="xl:col-span-8 space-y-5">
          {/* Card 1: Role Identity & Target Vault Picker */}
          <section className="rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiBriefcase className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                  1. Role Identity &amp; Target Vault
                </h2>
                <p className="text-xs text-[#5B6479] dark:text-slate-400">
                  Name the job and pick which curated subscriber vault receives it
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="jobTitle"
                className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
              >
                Job / Role Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="jobTitle"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                }}
                placeholder="e.g. Chief Financial Officer — GCC Retail Group"
                className={`${inputClass} ${errors.title ? 'border-rose-500' : ''}`}
              />
              {errors.title && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.title}</p>
              )}
            </div>

            {/* Interactive Visual Vault Grid */}
            <div>
              <span className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-2">
                Select Opportunity Vault <span className="text-rose-500">*</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {VAULT_OPTIONS.map((vault) => {
                  const selected = vaultName === vault;
                  const meta = VAULT_META[vault];
                  return (
                    <button
                      key={vault}
                      type="button"
                      onClick={() => setVaultName(vault)}
                      className={`text-left rounded-xl border p-3 transition cursor-pointer ${
                        selected
                          ? 'border-[#061B36] bg-[#FAF8F5] ring-1 ring-[#061B36] shadow-xs dark:border-[#D4AF37] dark:bg-[#081B33] dark:ring-[#D4AF37]'
                          : 'border-[#E2E8F0] bg-white hover:border-[#D6952F]/70 dark:border-[#1E3557] dark:bg-[#08172E]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            selected
                              ? 'bg-[#061B36] text-[#F0C27B] dark:bg-[#D4AF37] dark:text-[#061B36]'
                              : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                          }`}
                        >
                          {meta?.tag ?? 'Vault'}
                        </span>
                        {selected && (
                          <HiCheckCircle className="h-4 w-4 shrink-0 text-[#C8842D] dark:text-[#F0C27B]" />
                        )}
                      </div>
                      <p className="mt-2 text-xs font-bold text-[#061B36] dark:text-white leading-snug">
                        {vault.replace(' Access Vault', '')} Vault
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#5B6479] dark:text-slate-400">
                        {meta?.audience}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Engagement Type Pills */}
            <div>
              <span className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-2">
                Engagement Format
              </span>
              <div className="flex flex-wrap gap-2">
                {EMPLOYMENT_TYPES.map((type) => {
                  const active = employmentType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEmploymentType(type)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'bg-[#061B36] text-[#F0C27B] dark:bg-[#D6952F] dark:text-[#061B36]'
                          : 'border border-[#E9E5DC] bg-[#FAF8F5] text-[#5B6479] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-300'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Card 2: Location, Experience & Compensation */}
          <section className="rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiGlobeAlt className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                  2. Location, Tenure &amp; Compensation
                </h2>
                <p className="text-xs text-[#5B6479] dark:text-slate-400">
                  Help candidates verify corridor eligibility and package alignment immediately
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="jobLocation"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  City / Hub <span className="text-rose-500">*</span>
                </label>
                <input
                  id="jobLocation"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
                  }}
                  placeholder="Dubai / Bengaluru / Hybrid"
                  className={`${inputClass} ${errors.location ? 'border-rose-500' : ''}`}
                />
                {errors.location && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.location}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="jobCountry"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Country / Corridor <span className="text-rose-500">*</span>
                </label>
                <input
                  id="jobCountry"
                  type="text"
                  list="recruiter-country-list"
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    if (errors.country) setErrors((prev) => ({ ...prev, country: '' }));
                  }}
                  placeholder="India / United Arab Emirates"
                  className={`${inputClass} ${errors.country ? 'border-rose-500' : ''}`}
                />
                <datalist id="recruiter-country-list">
                  {countryNames.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
                {errors.country && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.country}</p>
                )}
              </div>
            </div>

            {/* Quick Country Shortcuts */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#8C9AC0] mr-1">Quick hubs:</span>
              {QUICK_COUNTRIES.map((hub) => (
                <button
                  key={hub}
                  type="button"
                  onClick={() => {
                    setCountry(hub);
                    if (errors.country) setErrors((prev) => ({ ...prev, country: '' }));
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                    country === hub
                      ? 'bg-[#FDF4E6] text-[#B37517] border border-[#E8D2AF] dark:bg-[#D6952F]/20 dark:text-[#F0C27B] dark:border-[#D6952F]/35'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300'
                  }`}
                >
                  {hub}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label
                  htmlFor="jobExperience"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Experience Range
                </label>
                <input
                  id="jobExperience"
                  type="text"
                  value={experienceRange}
                  onChange={(e) => setExperienceRange(e.target.value)}
                  placeholder="e.g. 10–15 years"
                  className={inputClass}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {EXPERIENCE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setExperienceRange(preset)}
                      className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold transition cursor-pointer ${
                        experienceRange === preset
                          ? 'bg-[#061B36] text-[#F0C27B] dark:bg-[#D4AF37] dark:text-[#061B36]'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/5 dark:text-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="jobCompensation"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
                >
                  Compensation / Package
                </label>
                <input
                  id="jobCompensation"
                  type="text"
                  value={compensation}
                  onChange={(e) => setCompensation(e.target.value)}
                  placeholder="e.g. ₹75L – ₹1.1Cr PA or AED 50,000/mo"
                  className={inputClass}
                />
                <p className="mt-1.5 text-[11px] text-[#8C9AC0]">
                  Transparent compensation ranges drive 2x higher senior engagement.
                </p>
              </div>
            </div>
          </section>

          {/* Card 3: Skills Tag Builder & Role Description */}
          <section className="rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                  <HiDocumentText className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                    3. Skills &amp; Job Scope
                  </h2>
                  <p className="text-xs text-[#5B6479] dark:text-slate-400">
                    Tag core competencies and describe key responsibilities
                  </p>
                </div>
              </div>

              {!description.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setDescription(DESCRIPTION_TEMPLATE);
                    if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
                  }}
                  className="shrink-0 rounded-lg border border-[#E8D2AF] bg-[#FDF4E6] px-2.5 py-1 text-[11px] font-bold text-[#B37517] hover:bg-[#F9EBD4] dark:border-[#D6952F]/35 dark:bg-[#D6952F]/15 dark:text-[#F0C27B] transition cursor-pointer"
                >
                  Use Structure Guide
                </button>
              )}
            </div>

            {/* Interactive Skill Tag Input */}
            <div>
              <label
                htmlFor="jobSkillInput"
                className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
              >
                Key Skills &amp; Competencies ({skills.length}/10)
              </label>

              <div className="flex gap-2">
                <input
                  id="jobSkillInput"
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleSkillKeyDown}
                  placeholder="Type a skill and press Enter (e.g. P&L Management)"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => addSkill(skillInput)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl border border-[#CBD5E1] bg-[#FAF8F5] px-4 py-2 text-xs font-bold text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-white transition cursor-pointer"
                >
                  <HiPlus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>

              {skills.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#061B36] px-3 py-1 text-xs font-bold text-[#F0C27B] dark:bg-[#D4AF37]/20 dark:border dark:border-[#D4AF37]/40"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="rounded-full hover:bg-white/20 p-0.5 cursor-pointer"
                      >
                        <HiXMark className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-[#8C9AC0] mr-1">Suggested:</span>
                {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => addSkill(sug)}
                    className="rounded-lg border border-dashed border-[#CBD5E1] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B6479] hover:border-[#D6952F] hover:text-[#061B36] dark:border-white/15 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
                  >
                    + {sug}
                  </button>
                ))}
              </div>
            </div>

            {/* Mandate Description */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="jobDescription"
                  className="block text-xs font-bold text-[#334155] dark:text-slate-300"
                >
                  Role Description &amp; Deliverables <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] text-[#8C9AC0]">
                  {description.trim().length} characters
                </span>
              </div>
              <textarea
                id="jobDescription"
                rows={6}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
                }}
                placeholder="Describe strategic role scope, reporting structure, stakeholder leadership, and ideal candidate pedigree..."
                className={`${inputClass} resize-y ${errors.description ? 'border-rose-500' : ''}`}
              />
              {errors.description && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.description}</p>
              )}
            </div>
          </section>

          {/* Card 4: Direct Contact Routing & Actions */}
          <section className="rounded-2xl border border-[#E9E5DC] bg-white p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340] space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FDF4E6] text-[#C8842D] dark:bg-[#D6952F]/15 dark:text-[#F0C27B]">
                <HiEnvelope className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#061B36] dark:text-white">
                  4. Direct Application Channel
                </h2>
                <p className="text-xs text-[#5B6479] dark:text-slate-400">
                  Where qualified subscribers submit CVs and outreach directly
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="jobContactEmail"
                className="block text-xs font-bold text-[#334155] dark:text-slate-300 mb-1.5"
              >
                Direct Recruiter / Hiring Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="jobContactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => {
                  setContactEmail(e.target.value);
                  if (errors.contactEmail) setErrors((prev) => ({ ...prev, contactEmail: '' }));
                }}
                placeholder="talent@company.com"
                className={`${inputClass} ${errors.contactEmail ? 'border-rose-500' : ''}`}
              />
              {errors.contactEmail && (
                <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.contactEmail}</p>
              )}
            </div>

            <div className="pt-3 border-t border-[#F0EBE1] dark:border-white/10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => submitJob('DRAFT')}
                className="rounded-xl border border-[#DCE3EE] bg-[#FAF8F5] px-5 py-3 text-xs font-bold text-[#061B36] hover:border-[#D6952F] dark:border-[#1E3557] dark:bg-[#08172E] dark:text-slate-200 transition cursor-pointer"
              >
                Save as Draft
              </button>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#061B36] hover:bg-[#102E57] dark:bg-[#D4AF37] dark:hover:bg-[#C59B27] px-7 py-3 text-xs sm:text-sm font-bold text-[#F0C27B] dark:text-[#070C1B] shadow-md transition cursor-pointer"
              >
                <HiPlusCircle className="h-4 w-4" />
                <span>Publish Job to Vault</span>
                <HiCheck className="h-4 w-4" />
              </button>
            </div>
          </section>
        </div>

        {/* RIGHT STICKY COLUMN: LIVE VAULT PREVIEW & READINESS CHECKLIST */}
        <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-20">
          {/* Live Candidate Vault Card Preview */}
          <div className="rounded-2xl border border-[#D6952F]/40 bg-white p-5 shadow-sm dark:border-[#D6952F]/35 dark:bg-[#0E2340]">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F0EBE1] dark:border-white/10">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#C8842D] dark:text-[#F0C27B]">
                <HiEye className="h-3.5 w-3.5" />
                <span>Live Vault Preview</span>
              </span>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-500/30 dark:text-emerald-300">
                Candidate View
              </span>
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF4E6] border border-[#E8D2AF] px-2.5 py-0.5 text-[10.5px] font-bold text-[#B37517] dark:bg-[#D6952F]/20 dark:border-[#D6952F]/35 dark:text-[#F0C27B]">
                  <HiBolt className="h-3 w-3" />
                  {vaultName}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {employmentType}
                </span>
              </div>

              <h3 className="mt-3 text-base sm:text-lg font-extrabold text-[#061B36] dark:text-white leading-snug">
                {title.trim() || 'Your Job Title Appears Here'}
              </h3>

              <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#5B6479] dark:text-slate-300">
                <HiBuildingOffice2 className="h-3.5 w-3.5 text-[#8C9AC0]" />
                <span>{profile.companyName}</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-[11.5px] text-[#334155] dark:text-slate-300">
                <div className="flex items-center gap-1.5 rounded-lg bg-[#FAF8F5] border border-[#F0EBE1] px-2.5 py-1.5 dark:bg-[#08172E] dark:border-white/10">
                  <HiMapPin className="h-3.5 w-3.5 shrink-0 text-[#C8842D]" />
                  <span className="truncate">
                    {location.trim() || 'City'}
                    {country.trim() ? `, ${country.trim()}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 rounded-lg bg-[#FAF8F5] border border-[#F0EBE1] px-2.5 py-1.5 dark:bg-[#08172E] dark:border-white/10">
                  <HiClock className="h-3.5 w-3.5 shrink-0 text-[#C8842D]" />
                  <span className="truncate">{experienceRange || 'Flexible exp'}</span>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-[#FAF8F5] border border-[#F0EBE1] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#061B36] dark:bg-[#08172E] dark:border-white/10 dark:text-white">
                <HiBanknotes className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span className="truncate">
                  {compensation.trim() || 'Competitive Executive Package'}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#5B6479] dark:text-slate-400 line-clamp-4">
                {description.trim() ||
                  'As you type your role scope and executive deliverables, a live snapshot renders here so you can verify clarity before publishing.'}
              </p>

              {(skills.length > 0 ? skills : ['Leadership', 'Strategy']).slice(0, 5).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(skills.length > 0 ? skills : ['Leadership', 'Strategy'])
                    .slice(0, 5)
                    .map((sk) => (
                      <span
                        key={sk}
                        className="rounded-md bg-[#F8FAFD] border border-[#E2E8F0] px-2 py-0.5 text-[10.5px] font-semibold text-[#334155] dark:bg-[#08172E] dark:border-white/10 dark:text-slate-300"
                      >
                        {sk}
                      </span>
                    ))}
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-[#F0EBE1] dark:border-white/10 flex items-center justify-between text-[11px] text-[#5B6479] dark:text-slate-400">
                <span>Direct Contact</span>
                <span className="font-bold text-[#061B36] dark:text-[#F0C27B] truncate max-w-[180px]">
                  {contactEmail.trim() || profile.workEmail}
                </span>
              </div>
            </div>
          </div>

          {/* Mandate Readiness Checklist */}
          <div className="rounded-2xl border border-[#E9E5DC] bg-white p-5 shadow-xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#061B36] dark:text-white">
                Publish Readiness
              </h3>
              <span className="text-xs font-extrabold text-[#C8842D] dark:text-[#F0C27B]">
                {readyCount}/{readinessChecks.length}
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D6952F] to-emerald-500 transition-all duration-300"
                style={{ width: `${Math.round((readyCount / readinessChecks.length) * 100)}%` }}
              />
            </div>

            <ul className="mt-4 space-y-2.5">
              {readinessChecks.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5 text-xs">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      item.done
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-300 dark:border-white/20'
                    }`}
                  >
                    {item.done && <HiCheck className="h-2.5 w-2.5" />}
                  </span>
                  <span
                    className={
                      item.done
                        ? 'font-semibold text-[#061B36] dark:text-white'
                        : 'text-[#5B6479] dark:text-slate-400'
                    }
                  >
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </form>
    </div>
  );
}
