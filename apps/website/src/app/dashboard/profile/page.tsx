'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { canGoBackInApp, useCanGoBack } from '@/lib/navigation';
import {
  HiAcademicCap,
  HiArrowDownTray,
  HiArrowRight,
  HiArrowUpTray,
  HiBolt,
  HiBriefcase,
  HiBuildingOffice2,
  HiCamera,
  HiCheck,
  HiChevronRight,
  HiClock,
  HiDocumentText,
  HiEnvelope,
  HiGift,
  HiGlobeAlt,
  HiLockClosed,
  HiMapPin,
  HiPencilSquare,
  HiPhone,
  HiPlus,
  HiShieldCheck,
  HiSparkles,
  HiTrash,
  HiXMark,
} from 'react-icons/hi2';
import { useAuth } from '@/lib/auth';
import {
  fetchMyCandidateProfile,
  updateMyProfile,
  uploadProfileImage,
  removeProfileImage,
  fetchMyResumes,
  uploadResume,
  processMyResume,
} from '@/lib/services';
import type { CandidateProfileDetail, Resume, UserProfile } from '@/lib/types';
import {
  Button,
  Card,
  Input,
  Skeleton,
  ErrorState,
  Alert,
  useToast,
} from '@/components/ui';
import { formatDate } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';

interface FormState {
  fullName: string;
  phone: string;
  location: string;
  yearsExperience: string;
  monthsExperience: string;
  currentJobTitle: string;
  currentCompany: string;
}

interface EducationState {
  degree: string;
  university: string;
  field: string;
  year: string;
}

interface PreferencesState {
  noticePeriod: string;
  workPreference: string;
  preferredRole: string;
  preferredLocation: string;
}

type DrawerSection = 'basic-details' | 'experience' | 'skills' | 'preferences' | 'education' | null;

const emptyForm: FormState = {
  fullName: '',
  phone: '',
  location: '',
  yearsExperience: '',
  monthsExperience: '',
  currentJobTitle: '',
  currentCompany: '',
};

const emptyEducation: EducationState = {
  degree: '',
  university: '',
  field: '',
  year: '',
};

const emptyPreferences: PreferencesState = {
  noticePeriod: '',
  workPreference: '',
  preferredRole: '',
  preferredLocation: '',
};

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return `${bytes} bytes`;
}

function getProfileImageUrl(img: string | null | undefined): string | null {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  const base = process.env.NEXT_PUBLIC_API_URL || '';
  return `${base}/storage/${img}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const hasPrevPage = useCanGoBack();
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);

  // Profile image state
  const [profileImg, setProfileImg] = useState<string | null>(user?.profile?.profileImg ?? null);
  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [imgLoading, setImgLoading] = useState(false);
  const [imgError, setImgError] = useState('');

  // Resumes state
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [resumeLoading, setResumeLoading] = useState(true);
  const [resumeUploading, setResumeUploading] = useState(false);
  const resumeInputRef = useRef<HTMLInputElement>(null);

  // Active section for table of contents
  const [activeSection, setActiveSection] = useState('basic-details');

  // Persisted Candidate Background & AI Extracted Profile state
  const [skills, setSkills] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<PreferencesState>(emptyPreferences);
  const [education, setEducation] = useState<EducationState>(emptyEducation);
  const [candidateProfile, setCandidateProfile] = useState<CandidateProfileDetail | null>(null);
  const [syncingAi, setSyncingAi] = useState(false);

  // ─────────────────────────────────────────────────────────────────
  // RIGHT-SIDE DRAWER MODAL STATE FOR SECTION EDITING
  // ─────────────────────────────────────────────────────────────────
  const [activeDrawer, setActiveDrawer] = useState<DrawerSection>(null);
  const [renderedDrawer, setRenderedDrawer] = useState<DrawerSection>(null);
  const isDrawerOpen = activeDrawer !== null;
  const drawerSection = activeDrawer ?? renderedDrawer;
  const [draftForm, setDraftForm] = useState<FormState>(emptyForm);
  const [draftSkills, setDraftSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [draftPreferences, setDraftPreferences] = useState<PreferencesState>(emptyPreferences);
  const [draftEducation, setDraftEducation] = useState<EducationState>(emptyEducation);
  const [drawerErrors, setDrawerErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const loadProfileData = useCallback(() => {
    setLoading(true);
    setLoadError('');
    fetchMyCandidateProfile()
      .then(({ profile, candidateProfile: cand }) => {
        const data = profile ?? ({} as UserProfile);
        setCandidateProfile(cand);

        const totalMonths = cand?.totalExperienceMonths;
        const derivedYears =
          data.yearsExperience != null
            ? String(data.yearsExperience)
            : totalMonths != null
              ? String(Math.floor(totalMonths / 12))
              : '';
        const derivedMonths =
          data.monthsExperience != null
            ? String(data.monthsExperience)
            : totalMonths != null
              ? String(totalMonths % 12)
              : '';

        const loadedForm: FormState = {
          fullName: data.fullName || cand?.fullName || '',
          phone: data.phone || cand?.phone || '',
          location: data.location || cand?.location || '',
          yearsExperience: derivedYears,
          monthsExperience: derivedMonths,
          currentJobTitle: data.currentJobTitle || cand?.currentJobTitle || '',
          currentCompany: data.currentCompany || cand?.currentCompany || '',
        };
        setForm(loadedForm);
        setProfileImg(data.profileImg ?? null);

        const loadedSkills =
          Array.isArray(data.skills) && data.skills.length > 0
            ? data.skills
            : cand?.skills && cand.skills.length > 0
              ? cand.skills
              : [];
        setSkills(loadedSkills);

        const loadedEduList =
          Array.isArray(data.education) && data.education.length > 0
            ? data.education
            : cand?.education ?? [];
        const firstEdu = loadedEduList[0];
        if (firstEdu) {
          setEducation({
            degree: firstEdu.qualification || '',
            university: firstEdu.institution || '',
            field: firstEdu.field || '',
            year: firstEdu.endYear != null ? String(firstEdu.endYear) : '',
          });
        } else {
          setEducation(emptyEducation);
        }

        if (data.careerPreferences) {
          setPreferences({
            noticePeriod: data.careerPreferences.noticePeriod || '',
            workPreference: data.careerPreferences.workPreference || '',
            preferredRole:
              data.careerPreferences.preferredRole || cand?.currentJobTitle || '',
            preferredLocation:
              data.careerPreferences.preferredLocation || cand?.location || '',
          });
        } else if (cand) {
          setPreferences({
            noticePeriod: '',
            workPreference: '',
            preferredRole: cand.currentJobTitle || '',
            preferredLocation: cand.location || '',
          });
        } else {
          setPreferences(emptyPreferences);
        }
      })
      .catch((e) => setLoadError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const loadResumesData = useCallback(() => {
    setResumeLoading(true);
    fetchMyResumes()
      .then((data) => setResumes(Array.isArray(data) ? data : []))
      .catch(() => setResumes([]))
      .finally(() => setResumeLoading(false));
  }, []);

  useEffect(() => {
    loadProfileData();
    loadResumesData();
  }, [loadProfileData, loadResumesData]);

  // Handle ESC key to close active drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeDrawer) {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeDrawer]);

  // Notify global floating widgets (WhatsApp / AI Chatbot) to hide while an edit drawer is open
  useEffect(() => {
    const isOpen = activeDrawer !== null;
    document.body.dataset.profileDrawerOpen = isOpen ? 'true' : 'false';
    window.dispatchEvent(new CustomEvent('ge-profile-drawer', { detail: { open: isOpen } }));
    return () => {
      document.body.dataset.profileDrawerOpen = 'false';
      window.dispatchEvent(new CustomEvent('ge-profile-drawer', { detail: { open: false } }));
    };
  }, [activeDrawer]);

  // Open right drawer with fresh draft copies
  const openDrawer = (section: DrawerSection) => {
    setDraftForm({ ...form });
    setDraftSkills([...skills]);
    setNewSkillInput('');
    setDraftPreferences({
      noticePeriod: preferences.noticePeriod || '30 Days',
      workPreference: preferences.workPreference || 'Hybrid (Preferred)',
      preferredRole: preferences.preferredRole,
      preferredLocation: preferences.preferredLocation,
    });
    setDraftEducation({ ...education });
    setDrawerErrors({});
    setRenderedDrawer(section);
    setActiveDrawer(section);
  };

  const closeDrawer = () => {
    setActiveDrawer(null);
    setDrawerErrors({});
  };

  const updateDraft = (field: keyof FormState, value: string) => {
    setDraftForm((f) => ({ ...f, [field]: value }));
    if (drawerErrors[field]) {
      setDrawerErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateDraft = (): boolean => {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (activeDrawer === 'basic-details') {
      if (!draftForm.fullName.trim()) {
        errs.fullName = 'Full name is required.';
      }
    }
    if (activeDrawer === 'experience') {
      if (draftForm.yearsExperience && !/^\d{1,2}$/.test(draftForm.yearsExperience)) {
        errs.yearsExperience = 'Enter a valid number of years (0-99).';
      }
      if (draftForm.monthsExperience && !/^\d{1,2}$/.test(draftForm.monthsExperience)) {
        errs.monthsExperience = 'Enter a valid number of months (0-11).';
      }
    }
    setDrawerErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveDrawer = async () => {
    if (!validateDraft()) return;
    setSaving(true);
    try {
      if (activeDrawer === 'basic-details' || activeDrawer === 'experience') {
        const payload = {
          fullName: draftForm.fullName || undefined,
          phone: draftForm.phone || undefined,
          location: draftForm.location || undefined,
          yearsExperience: draftForm.yearsExperience ? Number(draftForm.yearsExperience) : undefined,
          monthsExperience: draftForm.monthsExperience ? Number(draftForm.monthsExperience) : undefined,
          currentJobTitle: draftForm.currentJobTitle || undefined,
          currentCompany: draftForm.currentCompany || undefined,
        };
        const updated = await updateMyProfile(payload);
        setForm({ ...draftForm });
        if (setUser && updated) {
          setUser(updated);
        }
        showToast('Profile information saved successfully', 'success');
      } else if (activeDrawer === 'skills') {
        const updated = await updateMyProfile({
          skills: draftSkills,
          confirmExtractedProfile: true,
        });
        setSkills([...draftSkills]);
        if (setUser && updated) setUser(updated);
        showToast('Skills saved to your profile', 'success');
      } else if (activeDrawer === 'preferences') {
        const updated = await updateMyProfile({ careerPreferences: draftPreferences });
        setPreferences({ ...draftPreferences });
        if (setUser && updated) setUser(updated);
        showToast('Career preferences saved', 'success');
      } else if (activeDrawer === 'education') {
        const yearNum = draftEducation.year.trim() ? Number(draftEducation.year.trim()) : undefined;
        const educationPayload = draftEducation.degree.trim()
          ? [
              {
                qualification: draftEducation.degree.trim(),
                institution: draftEducation.university.trim() || undefined,
                field: draftEducation.field.trim() || undefined,
                endYear: yearNum && Number.isInteger(yearNum) ? yearNum : undefined,
              },
            ]
          : [];
        const updated = await updateMyProfile({
          education: educationPayload,
          confirmExtractedProfile: true,
        });
        setEducation({ ...draftEducation });
        if (setUser && updated) setUser(updated);
        showToast('Education details saved', 'success');
      }
      closeDrawer();
    } catch (e) {
      showToast(getErrorMessage(e), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddDraftSkill = () => {
    const trimmed = newSkillInput.trim();
    if (!trimmed) return;
    if (draftSkills.includes(trimmed)) {
      showToast('Skill already in your list', 'info');
      return;
    }
    setDraftSkills([...draftSkills, trimmed]);
    setNewSkillInput('');
  };

  const handleRemoveDraftSkill = (skill: string) => {
    setDraftSkills(draftSkills.filter((s) => s !== skill));
  };

  // Profile image upload handlers
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setImgError('Only JPG, PNG, and WebP images are allowed.');
      setImgFile(null);
      setImgPreview(null);
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setImgError('File too large. Maximum size is 5MB.');
      setImgFile(null);
      setImgPreview(null);
      return;
    }

    setImgError('');
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
  };

  const clearImagePreview = () => {
    setImgFile(null);
    setImgPreview(null);
    setImgError('');
    if (imgPreview) URL.revokeObjectURL(imgPreview);
  };

  const handleImageUpload = async () => {
    if (!imgFile) return;
    setImgLoading(true);
    setImgError('');
    try {
      const updatedUser = await uploadProfileImage(imgFile);
      clearImagePreview();
      if (updatedUser?.profile?.profileImg) {
        setProfileImg(updatedUser.profile.profileImg);
      }
      if (setUser) setUser(updatedUser);
      showToast('Profile photo updated successfully', 'success');
      loadProfileData();
    } catch (e) {
      setImgError(getErrorMessage(e));
      clearImagePreview();
    } finally {
      setImgLoading(false);
    }
  };

  const handleImageRemove = async () => {
    setImgLoading(true);
    setImgError('');
    try {
      const updatedUser = await removeProfileImage();
      setProfileImg(null);
      if (setUser) setUser(updatedUser);
      showToast('Profile picture removed', 'success');
      loadProfileData();
    } catch (e) {
      setImgError(getErrorMessage(e));
    } finally {
      setImgLoading(false);
    }
  };

  // Direct resume upload handler
  const handleResumeFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const hasValidExt = allowedExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));
    if (!hasValidExt) {
      showToast('Only PDF, DOC, and DOCX files are supported.', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Resume file must be under 5 MB.', 'error');
      return;
    }

    setResumeUploading(true);
    try {
      await uploadResume(file);
      showToast('Resume uploaded & AI-synced to your profile', 'success');
      await Promise.all([loadResumesData(), loadProfileData()]);
    } catch (e: any) {
      showToast(e?.message || 'Failed to upload resume', 'error');
    } finally {
      setResumeUploading(false);
      if (resumeInputRef.current) resumeInputRef.current.value = '';
    }
  };

  const handleSyncFromResume = async (resumeId: string) => {
    setSyncingAi(true);
    try {
      await processMyResume(resumeId);
      showToast('AI profile refreshed from your resume', 'success');
      await Promise.all([loadResumesData(), loadProfileData()]);
    } catch (e: any) {
      showToast(e?.message || 'Could not refresh profile from resume', 'error');
    } finally {
      setSyncingAi(false);
    }
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  // Completeness score logic
  const displayName = form.fullName || user?.profile?.fullName || user?.email || 'Executive Candidate';
  const displayInitial = (displayName.trim()[0] || '?').toUpperCase();
  const latestResume = resumes[0];

  let completeness = 25; // base account
  if (form.fullName) completeness += 15;
  if (form.phone) completeness += 10;
  if (form.location) completeness += 10;
  if (form.currentJobTitle) completeness += 15;
  if (form.currentCompany) completeness += 10;
  if (form.yearsExperience) completeness += 5;
  if (latestResume) completeness += 10;

  const experienceText =
    form.yearsExperience || form.monthsExperience
      ? `${form.yearsExperience || '0'} Years ${
          form.monthsExperience ? `${form.monthsExperience} Months` : ''
        }`
      : 'Experienced Executive';

  return (
    <div className="space-y-5">
      {/* ═════════════════════════════════════════════════════════════════
          1. EXECUTIVE PROFILE HEADER BANNER (ALIGNED WITH DASHBOARD)
          ═════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden rounded-3xl border border-[#DCE5F2] bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE] to-[#E6EFFB] p-5 sm:p-6 shadow-xs dark:border-[#1E3557] dark:from-[#0B1F3A] dark:via-[#0D2340] dark:to-[#091A31]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full sm:w-3/5 opacity-70 dark:opacity-45 bg-cover bg-center [mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)] [-webkit-mask-image:linear-gradient(90deg,transparent_0%,rgba(0,0,0,0.35)_32%,black_75%)]"
          style={{ backgroundImage: "url('/images/vault_uae_global.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EEF4FC] via-[#F7FAFE]/70 to-transparent dark:from-[#0B1F3A] dark:via-[#0D2340]/70 dark:to-transparent"
        />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
            <div className="relative shrink-0 self-start">
              {profileImg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getProfileImageUrl(profileImg) ?? undefined}
                  alt={displayName}
                  className="h-20 w-20 rounded-2xl border-2 border-[#D6952F] object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#D6952F] bg-gradient-to-tr from-[#061B36] to-[#13325B] text-2xl font-bold text-white shadow-sm">
                  {displayInitial}
                </div>
              )}
              <button
                type="button"
                onClick={() => document.getElementById('profile-img-input')?.click()}
                title="Upload profile photo"
                className="absolute -bottom-1.5 -right-1.5 rounded-full border border-[#E9E5DC] bg-white p-1.5 text-[#061B36] shadow-md transition hover:bg-slate-50 cursor-pointer dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white"
              >
                <HiCamera className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate font-sans text-xl sm:text-2xl font-extrabold tracking-tight text-[#061B36] dark:text-white">
                  {displayName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <HiShieldCheck className="h-3.5 w-3.5" />
                  <span>Verified Candidate</span>
                </span>
              </div>

              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#334155] dark:text-slate-200">
                {form.currentJobTitle || 'Executive Candidate'}
                {form.currentCompany ? ` at ${form.currentCompany}` : ''}
              </p>

              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4A5568] dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <HiMapPin className="h-3.5 w-3.5 text-[#D6952F]" />
                  <span>{form.location || 'Global'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <HiClock className="h-3.5 w-3.5 text-[#8C9AC0]" />
                  <span>{experienceText}</span>
                </span>
                {form.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <HiPhone className="h-3.5 w-3.5 text-[#8C9AC0]" />
                    <span>{form.phone}</span>
                  </span>
                )}
                {user?.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <HiEnvelope className="h-3.5 w-3.5 text-[#8C9AC0]" />
                    <span className="truncate max-w-[220px]">{user.email}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openDrawer('basic-details')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#061B36] px-4 py-2.5 text-xs font-bold text-[#F0C27B] shadow-2xs transition hover:bg-[#102E57] cursor-pointer"
            >
              <HiPencilSquare className="h-3.5 w-3.5" />
              <span>Edit Basic Details</span>
            </button>
            <Link
              href="/dashboard"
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

      {/* ═════════════════════════════════════════════════════════════════
          2. 2-COLUMN WORKSPACE: SIDEBAR TOOLS (4) | PROFILE MODULES (8)
          ═════════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT STICKY COLUMN: COMPLETENESS + QUICK NAV + ADVISORY */}
        <div className="col-span-12 lg:col-span-4 space-y-5 lg:sticky lg:top-20 self-start">
          {/* Profile Completeness & Readiness */}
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
                ? 'Complete your details & keep an active CV to improve AI match scores and recruiter reachouts.'
                : 'Your profile is 100% complete and optimized for global role matching.'}
            </p>

            <div className="mt-3.5 space-y-2 border-t border-[#F0EBE1] pt-3 text-[11px] dark:border-[#1E3557]">
              <div className="flex items-center justify-between text-[#061B36] dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  <HiCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Personal information</span>
                </span>
                <span className="font-bold text-emerald-600">Done</span>
              </div>

              <div className="flex items-center justify-between text-[#061B36] dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  {latestResume ? (
                    <HiCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  )}
                  <span>Active Resume / CV</span>
                </span>
                {latestResume ? (
                  <span className="font-bold text-emerald-600">Done</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => scrollToSection('resume-section')}
                    className="font-bold text-[#D6952F] underline cursor-pointer"
                  >
                    +10%
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between text-[#061B36] dark:text-slate-300">
                <span className="flex items-center gap-1.5">
                  {form.yearsExperience ? (
                    <HiCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  )}
                  <span>Years of experience</span>
                </span>
                {form.yearsExperience ? (
                  <span className="font-bold text-emerald-600">Done</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => openDrawer('experience')}
                    className="font-bold text-[#D6952F] underline cursor-pointer"
                  >
                    +10%
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick Section Navigator */}
          {/* <div className="rounded-2xl border border-[#E9E5DC] bg-white p-4 shadow-2xs dark:border-[#1E3557] dark:bg-[#0E2340]">
            <h3 className="px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#8C9AC0]">
              Profile Sections
            </h3>
            <nav className="space-y-1">
              {[
                { id: 'resume-section', label: 'Resume / CV', icon: HiDocumentText },
                { id: 'basic-details', label: 'Basic Information', icon: HiPencilSquare },
                { id: 'experience-section', label: 'Employment Details', icon: HiBriefcase },
                { id: 'skills-section', label: 'Key Skills', icon: HiBolt },
                { id: 'preferences-section', label: 'Career Preferences', icon: HiGlobeAlt },
                { id: 'education-section', label: 'Education & Credentials', icon: HiAcademicCap },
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
          </div> */}

          {/* FastForward Executive Advisory */}
          <div className="rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#061B36] to-[#122647] p-5 text-white shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F0C27B]">
                <HiBolt className="h-3 w-3 text-[#F0C27B]" />
                <span>FastForward Advisory</span>
              </span>
              <span className="text-[10px] text-slate-400">CXO Retained</span>
            </div>
            <h3 className="font-serif text-base font-bold text-white leading-snug">
              Executive Career Representation
            </h3>
            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
              Confidential representation by senior search partners for director, VP &amp; CXO
              roles across global &amp; international markets.
            </p>
            <Link href="/contact" className="mt-4 block">
              <Button
                size="sm"
                className="w-full bg-[#D6952F] hover:bg-[#C8842D] text-[#061B36] font-bold text-xs inline-flex items-center justify-center gap-1.5"
              >
                <span>Consult Search Partner</span>
                <HiArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            RIGHT MAIN COLUMN: READ-ONLY DISPLAY MODULES WITH EDIT DRAWERS
            ───────────────────────────────────────────────────────────── */}
        <div className="col-span-12 lg:col-span-8 space-y-5 min-w-0">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-40 rounded-2xl" />
              <Skeleton className="h-60 rounded-2xl" />
              <Skeleton className="h-60 rounded-2xl" />
            </div>
          ) : loadError ? (
            <ErrorState message={loadError} onRetry={loadProfileData} />
          ) : (
            <>
              {/* Photo Preview & Confirmation Bar (if new image selected) */}
              {imgPreview && (
                <div className="rounded-2xl border-2 border-[#D6952F] bg-[#FAF8F5] p-5 shadow-sm dark:bg-[#081B33] dark:border-[#D6952F]">
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgPreview}
                      alt="Preview"
                      className="h-20 w-20 rounded-full object-cover border-2 border-[#D6952F] shadow"
                    />
                    <div className="flex-1 text-center sm:text-left">
                      <p className="text-sm font-bold text-[#061B36] dark:text-white">
                        Confirm new profile picture
                      </p>
                      <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                        Selected: {imgFile?.name} ({formatFileSize(imgFile?.size || 0)})
                      </p>
                      {imgError && (
                        <p className="text-xs text-rose-600 mt-1 font-semibold">{imgError}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={clearImagePreview}
                        className="text-xs"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        loading={imgLoading}
                        onClick={handleImageUpload}
                        disabled={imgLoading}
                        className="bg-[#D6952F] hover:bg-[#C8842D] text-[#061B36] font-bold text-xs"
                      >
                        {imgLoading ? 'Uploading…' : 'Save Picture'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 1: RESUME / CV SECTION (Naukri Top Feature) */}
              <div
                id="resume-section"
                className="rounded-2xl border border-[#E9E5DC] bg-white p-6 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <HiDocumentText className="h-5 w-5 text-[#D6952F]" />
                      <h3 className="font-sans text-base font-bold text-[#061B36] dark:text-white">
                        Resume / Executive CV
                      </h3>
                    </div>
                    <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                      Recruiters evaluate candidate profiles with attached resumes 5x faster.
                    </p>
                  </div>

                  <div>
                    <input
                      ref={resumeInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeFileSelect}
                      className="hidden"
                      id="resume-upload-input"
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => resumeInputRef.current?.click()}
                      loading={resumeUploading}
                      disabled={resumeUploading}
                      className="bg-[#061B36] hover:bg-[#132B4F] text-white text-xs inline-flex items-center gap-1.5"
                    >
                      <HiArrowUpTray className="h-3.5 w-3.5" />
                      <span>{latestResume ? 'Update Resume' : 'Upload Resume'}</span>
                    </Button>
                  </div>
                </div>

                {resumeLoading ? (
                  <Skeleton className="h-20 rounded-xl" />
                ) : latestResume ? (
                  <div className="rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] p-4 dark:border-[#1E3557] dark:bg-[#081B33]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 shrink-0">
                          <HiDocumentText className="h-6 w-6" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-xs sm:text-sm text-[#061B36] dark:text-white truncate">
                              {latestResume.originalName}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full dark:bg-emerald-950 dark:text-emerald-300">
                              <HiCheck className="h-3 w-3" />
                              Active CV
                            </span>
                          </div>
                          <p className="text-[11px] text-[#8C9AC0] mt-0.5">
                            Uploaded on {formatDate(latestResume.uploadedAt)} ·{' '}
                            {formatFileSize(latestResume.fileSize)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={syncingAi}
                          onClick={() => handleSyncFromResume(latestResume.id)}
                          className="text-xs inline-flex items-center gap-1"
                        >
                          <HiSparkles className="h-3.5 w-3.5 text-[#D6952F]" />
                          <span>Sync AI</span>
                        </Button>
                        <Link href="/dashboard/resumes">
                          <Button size="sm" variant="outline" className="text-xs">
                            Manage All
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => resumeInputRef.current?.click()}
                    className="border-2 border-dashed border-[#E9E5DC] rounded-xl p-6 text-center cursor-pointer hover:border-[#D6952F] hover:bg-[#FAF8F5] transition dark:border-[#1E3557] dark:hover:bg-[#081B33]"
                  >
                    <HiArrowUpTray className="h-8 w-8 text-[#8C9AC0] mx-auto mb-2" />
                    <p className="text-xs font-bold text-[#061B36] dark:text-white">
                      Click to upload your resume
                    </p>
                    <p className="text-[11px] text-[#5B6479] dark:text-slate-400 mt-0.5">
                      Supported formats: PDF, DOC, DOCX (Max 5 MB)
                    </p>
                  </div>
                )}
              </div>

              {/* SECTION 2: BASIC INFORMATION (READ VIEW WITH EDIT BUTTON) */}
              <div
                id="basic-details"
                className="rounded-2xl border border-[#E9E5DC] bg-white p-6 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <HiPencilSquare className="h-5 w-5 text-[#D6952F]" />
                      <h3 className="font-sans text-base font-bold text-[#061B36] dark:text-white">
                        Basic Information
                      </h3>
                    </div>
                    <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                      Your identity and contact details visible to verified recruiters
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDrawer('basic-details')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5DC] px-3.5 py-1.5 text-xs font-bold text-[#061B36] hover:bg-[#FAF8F5] hover:border-[#D6952F] transition cursor-pointer dark:border-[#1E3557] dark:text-white dark:hover:bg-[#152943]"
                  >
                    <HiPencilSquare className="h-3.5 w-3.5 text-[#D6952F]" />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#FAF8F5] p-4 border border-[#E9E5DC] dark:bg-[#081B33] dark:border-[#1E3557]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Full Name
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {form.fullName || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Mobile Phone
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {form.phone || 'Not added'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Email Address
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white truncate">
                        {user?.email || 'Not available'}
                      </p>
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 bg-emerald-100/70 px-1.5 py-0.5 rounded-full dark:bg-emerald-950 dark:text-emerald-400">
                        <HiCheck className="h-2.5 w-2.5" />
                        Verified
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Current Location
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {form.location || 'Global'}
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION 3: EMPLOYMENT & EXPERIENCE (READ VIEW WITH EDIT BUTTON) */}
              <div
                id="experience-section"
                className="rounded-2xl border border-[#E9E5DC] bg-white p-6 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <HiBriefcase className="h-5 w-5 text-[#D6952F]" />
                      <h3 className="font-sans text-base font-bold text-[#061B36] dark:text-white">
                        Employment &amp; Experience
                      </h3>
                    </div>
                    <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                      Your current executive title, organization, and professional tenure
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDrawer('experience')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5DC] px-3.5 py-1.5 text-xs font-bold text-[#061B36] hover:bg-[#FAF8F5] hover:border-[#D6952F] transition cursor-pointer dark:border-[#1E3557] dark:text-white dark:hover:bg-[#152943]"
                  >
                    <HiPencilSquare className="h-3.5 w-3.5 text-[#D6952F]" />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#FAF8F5] p-4 border border-[#E9E5DC] dark:bg-[#081B33] dark:border-[#1E3557]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Current Job Title
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {form.currentJobTitle || 'Executive Candidate'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Current Organization
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {form.currentCompany || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Total Experience
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {experienceText}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Notice Period
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {preferences.noticePeriod || 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION 4: KEY SKILLS & COMPETENCIES (READ VIEW WITH EDIT BUTTON) */}
              <div
                id="skills-section"
                className="rounded-2xl border border-[#E9E5DC] bg-white p-6 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <HiBolt className="h-5 w-5 text-[#D6952F]" />
                      <h3 className="font-sans text-base font-bold text-[#061B36] dark:text-white">
                        Key Skills &amp; Competencies
                      </h3>
                    </div>
                    <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                      Recruiters search for these key terms when matching candidates with vault opportunities
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDrawer('skills')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5DC] px-3.5 py-1.5 text-xs font-bold text-[#061B36] hover:bg-[#FAF8F5] hover:border-[#D6952F] transition cursor-pointer dark:border-[#1E3557] dark:text-white dark:hover:bg-[#152943]"
                  >
                    <HiPencilSquare className="h-3.5 w-3.5 text-[#D6952F]" />
                    <span>Edit Skills</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {skills.length === 0 ? (
                    <p className="text-xs text-[#5B6479] dark:text-slate-400">
                      No skills saved yet. Upload a resume to auto-extract skills or click Edit Skills.
                    </p>
                  ) : (
                    skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-3.5 py-1 text-xs font-semibold text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-200"
                      >
                        {skill}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* SECTION 5: CAREER PREFERENCES (READ VIEW WITH EDIT BUTTON) */}
              <div
                id="preferences-section"
                className="rounded-2xl border border-[#E9E5DC] bg-white p-6 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <HiGlobeAlt className="h-5 w-5 text-[#D6952F]" />
                    <div>
                      <h3 className="font-sans text-base font-bold text-[#061B36] dark:text-white">
                        Career Preferences &amp; Target Roles
                      </h3>
                      <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                        Specifies your availability and target role tiers for headhunters
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDrawer('preferences')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5DC] px-3.5 py-1.5 text-xs font-bold text-[#061B36] hover:bg-[#FAF8F5] hover:border-[#D6952F] transition cursor-pointer dark:border-[#1E3557] dark:text-white dark:hover:bg-[#152943]"
                  >
                    <HiPencilSquare className="h-3.5 w-3.5 text-[#D6952F]" />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[#FAF8F5] p-4 border border-[#E9E5DC] dark:bg-[#081B33] dark:border-[#1E3557]">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Notice Period / Availability
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {preferences.noticePeriod || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Preferred Work Mode
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {preferences.workPreference || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Target Executive Level
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {preferences.preferredRole || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                      Target Geographies
                    </span>
                    <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white mt-0.5">
                      {preferences.preferredLocation || 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION 6: EDUCATION & CERTIFICATIONS (READ VIEW WITH EDIT BUTTON) */}
              <div
                id="education-section"
                className="rounded-2xl border border-[#E9E5DC] bg-white p-6 shadow-sm dark:border-[#1E3557] dark:bg-[#0E2340]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <HiAcademicCap className="h-5 w-5 text-[#D6952F]" />
                    <div>
                      <h3 className="font-sans text-base font-bold text-[#061B36] dark:text-white">
                        Education &amp; Credentials
                      </h3>
                      <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                        Degrees, academic institutions, and senior executive certifications
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openDrawer('education')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E9E5DC] px-3.5 py-1.5 text-xs font-bold text-[#061B36] hover:bg-[#FAF8F5] hover:border-[#D6952F] transition cursor-pointer dark:border-[#1E3557] dark:text-white dark:hover:bg-[#152943]"
                  >
                    <HiPencilSquare className="h-3.5 w-3.5 text-[#D6952F]" />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {education.degree ? (
                    <div className="p-4 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] dark:border-[#1E3557] dark:bg-[#081B33]">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-[#061B36] dark:text-white">
                            {education.degree}
                          </p>
                          {(education.university || education.field) && (
                            <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-1">
                              {[education.university, education.field].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                        {education.year && (
                          <span className="text-[10px] font-bold text-[#8C9AC0] bg-white dark:bg-[#0E2340] px-2 py-0.5 rounded border border-[#E9E5DC] dark:border-[#1E3557]">
                            {education.year}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#5B6479] dark:text-slate-400">
                      No education credentials saved yet. Upload a resume or click Edit to add your degree.
                    </p>
                  )}

                  {candidateProfile?.workExperience && candidateProfile.workExperience.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#8C9AC0]">
                        Extracted Career History ({candidateProfile.workExperience.length})
                      </p>
                      {candidateProfile.workExperience.slice(0, 4).map((work, index) => (
                        <div
                          key={`${work.company}-${index}`}
                          className="p-3 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] dark:border-[#1E3557] dark:bg-[#081B33] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#061B36] dark:text-white truncate">
                              {work.jobTitle || 'Role'} · {work.company}
                            </p>
                          </div>
                          {work.isCurrent && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full shrink-0 dark:bg-emerald-950 dark:text-emerald-300">
                              Current
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Hidden Profile Image File Input */}
          <input
            id="profile-img-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════════
          RIGHT-SIDE SLIDE-OVER DRAWER FOR EDITING PROFILE SECTIONS
          ═════════════════════════════════════════════════════════════════ */}
      <div
        role="dialog"
        aria-modal={isDrawerOpen}
        aria-hidden={!isDrawerOpen}
        className={`fixed inset-0 z-50 overflow-hidden transition-[visibility] duration-300 ${
          isDrawerOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className={`fixed inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-300 ease-out motion-reduce:transition-none ${
            isDrawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={closeDrawer}
          aria-hidden="true"
        />

        {/* Slide-Over Drawer Container */}
        <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
          <div
            className={`w-[calc(100vw-1rem)] sm:w-screen max-w-lg bg-white shadow-2xl flex flex-col border-l border-[#E9E5DC] dark:bg-[#0E2340] dark:border-[#1E3557] transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-[#E9E5DC] dark:border-[#1E3557] flex items-center justify-between bg-white dark:bg-[#0E2340]">
              <div>
                <h3 className="font-sans text-base sm:text-lg font-bold text-[#061B36] dark:text-white">
                  {drawerSection === 'basic-details' && 'Edit Basic Information'}
                  {drawerSection === 'experience' && 'Edit Employment & Experience'}
                  {drawerSection === 'skills' && 'Manage Key Skills'}
                  {drawerSection === 'preferences' && 'Edit Career Preferences'}
                  {drawerSection === 'education' && 'Edit Education & Credentials'}
                </h3>
                <p className="text-xs text-[#5B6479] dark:text-slate-400 mt-0.5">
                  {drawerSection === 'basic-details' && 'Update your name, contact phone, and location.'}
                  {drawerSection === 'experience' && 'Update your current designation, company, and tenure.'}
                  {drawerSection === 'skills' && 'Add or remove executive skill competencies.'}
                  {drawerSection === 'preferences' && 'Specify notice period, work mode, and target roles.'}
                  {drawerSection === 'education' && 'Update your highest degree and institution.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="p-2 rounded-xl text-slate-400 hover:text-[#061B36] hover:bg-slate-100 transition cursor-pointer dark:hover:bg-[#152943] dark:hover:text-white"
                title="Close panel"
              >
                <HiXMark className="h-5 w-5" />
              </button>
            </div>

              {/* Drawer Body with Input Controls */}
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* 1. BASIC DETAILS FORM */}
                {drawerSection === 'basic-details' && (
                  <div className="space-y-4">
                    <Input
                      label="Full Name *"
                      value={draftForm.fullName}
                      onChange={(e) => updateDraft('fullName', e.target.value)}
                      placeholder="e.g. Sudhanshu Sharma"
                      error={drawerErrors.fullName}
                      required
                    />

                    <Input
                      label="Mobile Phone Number"
                      value={draftForm.phone}
                      onChange={(e) => updateDraft('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      inputMode="tel"
                    />

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#061B36] dark:text-slate-300">
                        Email Address (Verified Account)
                      </label>
                      <input
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="w-full rounded-xl border border-[#E9E5DC] bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#5B6479] cursor-not-allowed dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-400"
                      />
                      <p className="text-[11px] text-[#8C9AC0]">Email address cannot be changed directly.</p>
                    </div>

                    <Input
                      label="Current Location / City"
                      value={draftForm.location}
                      onChange={(e) => updateDraft('location', e.target.value)}
                      placeholder="e.g. London, UK / Dubai, UAE"
                    />
                  </div>
                )}

                {/* 2. EMPLOYMENT DETAILS FORM */}
                {drawerSection === 'experience' && (
                  <div className="space-y-4">
                    <Input
                      label="Current Job Title"
                      value={draftForm.currentJobTitle}
                      onChange={(e) => updateDraft('currentJobTitle', e.target.value)}
                      placeholder="e.g. Vice President - Technology"
                    />

                    <Input
                      label="Current Organization / Company"
                      value={draftForm.currentCompany}
                      onChange={(e) => updateDraft('currentCompany', e.target.value)}
                      placeholder="e.g. Gravitas Enterprises"
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Years of Experience"
                        value={draftForm.yearsExperience}
                        onChange={(e) => updateDraft('yearsExperience', e.target.value)}
                        placeholder="e.g. 10"
                        inputMode="numeric"
                        error={drawerErrors.yearsExperience}
                      />

                      <Input
                        label="Months of Experience"
                        value={draftForm.monthsExperience}
                        onChange={(e) => updateDraft('monthsExperience', e.target.value)}
                        placeholder="e.g. 6"
                        inputMode="numeric"
                        error={drawerErrors.monthsExperience}
                      />
                    </div>
                  </div>
                )}

                {/* 3. SKILLS MANAGEMENT FORM */}
                {drawerSection === 'skills' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#061B36] dark:text-slate-300 mb-1.5">
                        Add New Competency
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newSkillInput}
                          onChange={(e) => setNewSkillInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddDraftSkill();
                            }
                          }}
                          placeholder="e.g. Cloud Architecture, Risk Management..."
                          className="flex-1 rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white focus:outline-none focus:border-[#D6952F]"
                        />
                        <Button
                          type="button"
                          size="sm"
                          onClick={handleAddDraftSkill}
                          className="bg-[#061B36] text-white text-xs whitespace-nowrap"
                        >
                          Add Skill
                        </Button>
                      </div>
                    </div>

                    <div className="pt-2">
                      <label className="block text-xs font-semibold text-[#8C9AC0] mb-2 uppercase tracking-wider">
                        Current Skills ({draftSkills.length})
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {draftSkills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-slate-200"
                          >
                            <span>{skill}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveDraftSkill(skill)}
                              className="text-slate-400 hover:text-rose-500 transition cursor-pointer"
                              title="Remove skill"
                            >
                              <HiXMark className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. CAREER PREFERENCES FORM */}
                {drawerSection === 'preferences' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#061B36] dark:text-slate-300 mb-1.5">
                        Notice Period / Availability
                      </label>
                      <select
                        value={draftPreferences.noticePeriod}
                        onChange={(e) =>
                          setDraftPreferences({ ...draftPreferences, noticePeriod: e.target.value })
                        }
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white"
                      >
                        <option value="Immediate">Immediate Joiner</option>
                        <option value="15 Days">15 Days</option>
                        <option value="30 Days">30 Days</option>
                        <option value="60 Days">60 Days</option>
                        <option value="Serving Notice">Currently Serving Notice</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#061B36] dark:text-slate-300 mb-1.5">
                        Preferred Work Mode
                      </label>
                      <select
                        value={draftPreferences.workPreference}
                        onChange={(e) =>
                          setDraftPreferences({
                            ...draftPreferences,
                            workPreference: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white"
                      >
                        <option value="Hybrid (Preferred)">Hybrid (Preferred)</option>
                        <option value="In-Office / On-Site">In-Office / On-Site</option>
                        <option value="Remote Only">Remote Only</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#061B36] dark:text-slate-300 mb-1.5">
                        Target Executive Level
                      </label>
                      <input
                        type="text"
                        value={draftPreferences.preferredRole}
                        onChange={(e) =>
                          setDraftPreferences({
                            ...draftPreferences,
                            preferredRole: e.target.value,
                          })
                        }
                        placeholder="e.g. Director / VP / CXO"
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#061B36] dark:text-slate-300 mb-1.5">
                        Target Geographies
                      </label>
                      <input
                        type="text"
                        value={draftPreferences.preferredLocation}
                        onChange={(e) =>
                          setDraftPreferences({
                            ...draftPreferences,
                            preferredLocation: e.target.value,
                          })
                        }
                        placeholder="e.g. Global, EMEA & North America"
                        className="w-full rounded-xl border border-[#E9E5DC] bg-[#FAF8F5] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#061B36] dark:border-[#1E3557] dark:bg-[#081B33] dark:text-white"
                      />
                    </div>
                  </div>
                )}

                {/* 5. EDUCATION FORM */}
                {drawerSection === 'education' && (
                  <div className="space-y-4">
                    <Input
                      label="Highest Degree / Qualification"
                      value={draftEducation.degree}
                      onChange={(e) =>
                        setDraftEducation({ ...draftEducation, degree: e.target.value })
                      }
                      placeholder="e.g. Master of Business Administration (MBA)"
                    />

                    <Input
                      label="University / Institution"
                      value={draftEducation.university}
                      onChange={(e) =>
                        setDraftEducation({ ...draftEducation, university: e.target.value })
                      }
                      placeholder="e.g. Premier Business School"
                    />

                    <Input
                      label="Field of Specialization"
                      value={draftEducation.field}
                      onChange={(e) =>
                        setDraftEducation({ ...draftEducation, field: e.target.value })
                      }
                      placeholder="e.g. Strategic Management & Finance"
                    />

                    <Input
                      label="Graduation Year"
                      value={draftEducation.year}
                      onChange={(e) =>
                        setDraftEducation({ ...draftEducation, year: e.target.value })
                      }
                      placeholder="e.g. 2018"
                    />
                  </div>
                )}
              </div>

              {/* Drawer Footer with Actions */}
              <div className="p-4 border-t border-[#E9E5DC] dark:border-[#1E3557] bg-[#FAF8F5] dark:bg-[#081B33] flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={closeDrawer}
                  disabled={saving}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  loading={saving}
                  disabled={saving}
                  onClick={handleSaveDrawer}
                  className="bg-[#D6952F] hover:bg-[#C8842D] text-[#061B36] font-bold text-xs"
                >
                  {saving ? 'Saving Changes…' : 'Save Changes'}
                </Button>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}
