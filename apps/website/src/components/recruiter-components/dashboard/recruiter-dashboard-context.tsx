'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type RecruiterCompanyType = 'consultancy' | 'company_recruiter';
export type RecruiterJobStatus = 'ACTIVE' | 'DRAFT' | 'PAUSED' | 'CLOSED';

export interface RecruiterCompanyProfile {
  companyType: RecruiterCompanyType;
  companyName: string;
  contactName: string;
  designation: string;
  workEmail: string;
  phone: string;
  address: string;
  companySize: string;
  industry: string;
  website: string;
  linkedInUrl: string;
  about: string;
  preferredVaults: string[];
}

export interface RecruiterJobItem {
  id: string;
  title: string;
  company: string;
  vaultName: string;
  location: string;
  country: string;
  employmentType: string;
  experienceRange: string;
  compensation: string;
  status: RecruiterJobStatus;
  viewsCount: number;
  contactEmail: string;
  skills: string[];
  description: string;
  postedAt: string;
}

export const VAULT_OPTIONS = [
  'Executive Access Vault',
  'Leadership Access Vault',
  'Management Access Vault',
  'UAE & Global Access Vault',
  'Remote Access Vault',
  'Early Career Access Vault',
] as const;

export const COMPANY_SIZE_OPTIONS = [
  '1–10 employees',
  '11–50 employees',
  '51–200 employees',
  '201–500 employees',
  '501–1,000 employees',
  '1,000+ employees',
] as const;

const STORAGE_KEY = 'ge_recruiter_dashboard_v1';

const DEFAULT_PROFILE: RecruiterCompanyProfile = {
  companyType: 'company_recruiter',
  companyName: 'Meridian Systems Pvt. Ltd.',
  contactName: 'Ananya Sharma',
  designation: 'Head of Talent Acquisition',
  workEmail: 'ananya@meridiansystems.com',
  phone: '+91 98765 43210',
  address: 'Tower B, DLF Cyber City, Gurugram, Haryana 122002',
  companySize: '201–500 employees',
  industry: 'Enterprise Software & Cloud Infrastructure',
  website: 'https://meridiansystems.com',
  linkedInUrl: 'https://linkedin.com/company/meridian-systems',
  about:
    'Enterprise software engineering organization hiring senior technology, finance, and regional leadership talent across India and GCC corridors.',
  preferredVaults: ['Leadership Access Vault', 'Executive Access Vault', 'Remote Access Vault'],
};

const DEFAULT_JOBS: RecruiterJobItem[] = [
  {
    id: 'rec-job-1',
    title: 'VP of Engineering — Cloud Platforms',
    company: 'Meridian Systems Pvt. Ltd.',
    vaultName: 'Executive Access Vault',
    location: 'Bengaluru / Hybrid',
    country: 'India',
    employmentType: 'Full-Time',
    experienceRange: '14–20 years',
    compensation: '₹95L – ₹1.35Cr PA',
    status: 'ACTIVE',
    viewsCount: 412,
    contactEmail: 'ananya@meridiansystems.com',
    skills: ['Distributed Systems', 'Cloud Architecture', 'Engineering Leadership', 'AWS'],
    description:
      'Lead a 120+ member engineering organization building multi-region B2B SaaS infrastructure across India and MENA.',
    postedAt: '2026-12-01',
  },
  {
    id: 'rec-job-2',
    title: 'Director — Enterprise Solution Architecture (GCC)',
    company: 'Meridian Systems Pvt. Ltd.',
    vaultName: 'UAE & Global Access Vault',
    location: 'Dubai',
    country: 'United Arab Emirates',
    employmentType: 'Full-Time',
    experienceRange: '10–15 years',
    compensation: 'AED 48,000 / mo + Benefits',
    status: 'ACTIVE',
    viewsCount: 289,
    contactEmail: 'ananya@meridiansystems.com',
    skills: ['Enterprise Architecture', 'Presales', 'GCC Banking', 'Kubernetes'],
    description:
      'Own technical advisory and large-scale cloud transformation mandates across DIFC and Riyadh financial clients.',
    postedAt: '2026-11-28',
  },
  {
    id: 'rec-job-3',
    title: 'Principal Product Manager — Core Billing',
    company: 'Meridian Systems Pvt. Ltd.',
    vaultName: 'Remote Access Vault',
    location: 'Remote (India / APAC)',
    country: 'Remote',
    employmentType: 'Full-Time',
    experienceRange: '8–12 years',
    compensation: '₹52L – ₹68L PA',
    status: 'PAUSED',
    viewsCount: 520,
    contactEmail: 'ananya@meridiansystems.com',
    skills: ['B2B SaaS', 'Pricing & Billing', 'Product Strategy', 'SQL'],
    description:
      'Drive global monetization and multi-currency subscription workflows for enterprise accounts.',
    postedAt: '2026-11-21',
  },
  {
    id: 'rec-job-4',
    title: 'Senior FP&A Business Partner',
    company: 'Meridian Systems Pvt. Ltd.',
    vaultName: 'Management Access Vault',
    location: 'Gurugram',
    country: 'India',
    employmentType: 'Full-Time',
    experienceRange: '6–10 years',
    compensation: '₹34L – ₹45L PA',
    status: 'DRAFT',
    viewsCount: 0,
    contactEmail: 'ananya@meridiansystems.com',
    skills: ['SaaS Metrics', 'Financial Modeling', 'Board Reporting', 'CA / MBA'],
    description:
      'Partner directly with regional business unit heads on quarterly forecasting, ARR analytics, and budget governance.',
    postedAt: '2026-12-04',
  },
];

interface RecruiterDashboardContextValue {
  profile: RecruiterCompanyProfile;
  jobs: RecruiterJobItem[];
  hydrated: boolean;
  updateProfile: (next: RecruiterCompanyProfile) => void;
  addJob: (
    job: Omit<RecruiterJobItem, 'id' | 'viewsCount' | 'postedAt'>,
  ) => RecruiterJobItem;
  updateJobStatus: (jobId: string, status: RecruiterJobStatus) => void;
  deleteJob: (jobId: string) => void;
}

const RecruiterDashboardContext = createContext<RecruiterDashboardContextValue | undefined>(
  undefined,
);

export function RecruiterDashboardProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<RecruiterCompanyProfile>(DEFAULT_PROFILE);
  const [jobs, setJobs] = useState<RecruiterJobItem[]>(DEFAULT_JOBS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          profile: RecruiterCompanyProfile;
          jobs: RecruiterJobItem[];
        }>;
        if (parsed.profile) setProfile(parsed.profile);
        if (Array.isArray(parsed.jobs)) setJobs(parsed.jobs);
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, jobs }));
    } catch {
      // ignore storage errors
    }
  }, [profile, jobs, hydrated]);

  const updateProfile = useCallback((next: RecruiterCompanyProfile) => {
    setProfile(next);
  }, []);

  const addJob = useCallback(
    (job: Omit<RecruiterJobItem, 'id' | 'viewsCount' | 'postedAt'>) => {
      const created: RecruiterJobItem = {
        ...job,
        id: `rec-job-${Date.now()}`,
        viewsCount: 0,
        postedAt: new Date().toISOString().slice(0, 10),
      };
      setJobs((prev) => [created, ...prev]);
      return created;
    },
    [],
  );

  const updateJobStatus = useCallback((jobId: string, status: RecruiterJobStatus) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status } : j)));
  }, []);

  const deleteJob = useCallback((jobId: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  }, []);

  return (
    <RecruiterDashboardContext.Provider
      value={{ profile, jobs, hydrated, updateProfile, addJob, updateJobStatus, deleteJob }}
    >
      {children}
    </RecruiterDashboardContext.Provider>
  );
}

export function useRecruiterDashboard() {
  const ctx = useContext(RecruiterDashboardContext);
  if (!ctx) {
    throw new Error('useRecruiterDashboard must be used within RecruiterDashboardProvider');
  }
  return ctx;
}
