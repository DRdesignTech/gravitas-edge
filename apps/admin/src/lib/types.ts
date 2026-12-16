export interface UserProfile {
  fullName?: string | null;
  phone?: string | null;
  location?: string | null;
  yearsExperience?: number | null;
  monthsExperience?: number | null;
  currentJobTitle?: string | null;
  currentCompany?: string | null;
}

export interface User {
  id: string;
  email: string;
  phone?: string | null;
  status: string;
  emailVerified?: boolean;
  createdAt: string;
  updatedAt?: string;
  roles: string[];
  profile?: UserProfile | null;
  subscriptions?: { id: string; status: string; plan?: { name?: string } }[];
}

export interface ExperienceLevel {
  id: string;
  name: string;
  slug?: string;
  code?: string;
  minYears: number;
  maxYears?: number | null;
  description?: string | null;
  sortOrder?: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  badge?: string | null;
  quote: string;
  linkedinUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Vault {
  id: string;
  name: string;
  description?: string | null;
  type: string;
  status: string;
  sortOrder?: number;
  createdAt?: string;
  deletedAt?: string | null;
  experienceLevels?: ExperienceLevel[];
  plans?: { id: string; name: string; isActive: boolean }[];
  _count?: { subscriptionAccess?: number };
}

export interface PlanCurrencyPrice {
  id?: string;
  currency: string;
  price: number;
  regularPrice: number;
  discountPercentage: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  regularPrice: number;
  discountPercentage: number;
  currency: string;
  currencyPrices?: PlanCurrencyPrice[];
  durationDays: number;
  isActive: boolean;
  status?: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  createdAt?: string;
  deletedAt?: string | null;
  vaults?: Vault[];
  _count?: { subscriptions?: number };
}

export interface AdminSubscription {
  id: string;
  userId: string;
  user?: { id: string; email: string };
  plan?: {
    id: string;
    name: string;
    price: number;
    regularPrice?: number;
    discountPercentage?: number;
    currency: string;
  } | null;
  status: string;
  effectiveStatus?: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  cancelledAt?: string | null;
  vaultAccessCount?: number;
}

export type CouponStatus =
  'ACTIVE' | 'SCHEDULED' | 'EXPIRED' | 'DISABLED' | 'USAGE_LIMIT_REACHED' | 'ARCHIVED';

export const COUPON_STATUSES: CouponStatus[] = [
  'ACTIVE',
  'SCHEDULED',
  'EXPIRED',
  'DISABLED',
  'USAGE_LIMIT_REACHED',
  'ARCHIVED',
];

export const COUPON_DISCOUNT_TYPES = ['PERCENTAGE', 'FIXED'] as const;

export interface Coupon {
  id: string;
  code: string;
  description?: string | null;
  discountType: (typeof COUPON_DISCOUNT_TYPES)[number];
  discountValue: number;
  validFrom: string;
  validUntil: string;
  usageLimit?: number | null;
  perUserUsageLimit: number;
  appliesToAllUsers: boolean;
  isActive: boolean;
  status?: CouponStatus;
  usageCount?: number;
  remainingUsage?: number | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  plans?: { id: string; name: string }[];
  users?: { id: string; email: string; name?: string | null }[];
}

export interface CouponUsageRow {
  id: string;
  usedAt: string;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  currency: string;
  user: { id: string; email: string; name: string | null };
  plan: { id: string; name: string };
  payment: { id: string; status: string };
  subscription: { id: string; status: string } | null;
}

export interface Opportunity {
  id: string;
  title: string;
  description?: string | null;
  qualification?: string | null;
  company?: string | null;
  location?: string | null;
  country?: string | null;
  employmentType?: string | null;
  industry?: string | null;
  functionalArea?: string | null;
  minExperience?: number | null;
  maxExperience?: number | null;
  applicationUrl?: string | null;
  applicationContact?: string | null;
  source?: string | null;
  salary?: string | null;
  experienceText?: string | null;
  externalRef?: string | null;
  jobId?: string | null;
  serialNo?: number;
  category: string;
  status: string;
  publishedDate?: string | null;
  expiryDate?: string | null;
  createdAt: string;
  updatedAt?: string;
  experienceLevels?: ExperienceLevel[];
  vaults?: Vault[];
  creator?: { id: string; email: string };
  _count?: { vaults?: number; experienceLevels?: number };
}

export interface ImportPreviewRow {
  excelRow: number;
  classification: 'VALID' | 'INVALID' | 'DUPLICATE' | 'SKIPPED';
  title: string | null;
  reason: string | null;
  fields: Record<string, unknown> | null;
}

export interface ImportSheetSummary {
  total: number;
  valid: number;
  invalid: number;
  duplicate: number;
  skipped: number;
}

export interface ImportPreviewSheet {
  sheetName: string;
  status: 'IMPORTED' | 'EMPTY' | 'SKIPPED';
  matchStatus: 'matched' | 'unmatched' | 'ambiguous' | 'meta';
  vault: { id: string; name: string; type: string } | null;
  reason: string | null;
  summary: ImportSheetSummary;
  rows: ImportPreviewRow[];
}

export interface ImportPreviewResponse {
  sourceType: 'csv' | 'xlsx';
  selectedVault: { id: string; name: string; type: string };
  sheets: ImportPreviewSheet[];
  summary: ImportSheetSummary;
  matchedSheets: Array<{ sheetName: string; vaultName: string | null }>;
  unmatchedSheets: Array<{ sheetName: string; reason: string }>;
}

export interface ImportSheetSelection {
  sheetName: string;
  include: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export const USER_STATUSES = ['ACTIVE', 'INACTIVE', 'SUSPENDED'] as const;
export const VAULT_TYPES = ['INDIA', 'GLOBAL', 'MIDDLE_EAST', 'INTERNATIONAL', 'OTHER'] as const;
export const VAULT_STATUSES = ['ACTIVE', 'INACTIVE', 'ARCHIVED'] as const;
export const SUBSCRIPTION_STATUSES = [
  'ACTIVE',
  'EXPIRED',
  'CANCELLED',
  'PENDING',
  'FAILED',
] as const;
export const OPPORTUNITY_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'EXPIRED'] as const;
export const OPPORTUNITY_CATEGORIES = [
  'INDIA',
  'GLOBAL',
  'MIDDLE_EAST',
  'INTERNATIONAL',
  'OTHER',
] as const;
export const EMPLOYMENT_TYPES = [
  'FULL_TIME',
  'PART_TIME',
  'CONTRACT',
  'INTERNSHIP',
  'FREELANCE',
  'REMOTE',
  'HYBRID',
  'OTHER',
] as const;
export const ROLES = ['USER', 'ADMIN'] as const;

export interface UserSummary {
  id: string;
  email: string;
  status?: string;
  referralCode?: string | null;
}

export interface ReferralCommissionMin {
  id: string;
  status: string;
  commissionAmount: number | string;
  createdAt: string;
}

export interface Referral {
  id: string;
  referrerId: string;
  referredUserId: string;
  code: string;
  referralLink?: string | null;
  status: string;
  successfulDate?: string | null;
  invalidReason?: string | null;
  suspendedReason?: string | null;
  createdAt: string;
  updatedAt?: string;
  deletedAt?: string | null;
  referrer: UserSummary;
  referredUser: UserSummary;
  commissions: ReferralCommissionMin[];
}

export interface ReferralCommission {
  id: string;
  referralId: string;
  subscriptionId?: string | null;
  commissionPercentage: number | string;
  commissionAmount: number | string;
  subscriptionAmount: number | string;
  status: string;
  approvedDate?: string | null;
  paidDate?: string | null;
  payoutReference?: string | null;
  rejectedReason?: string | null;
  createdAt: string;
  updatedAt?: string;
  referral?: {
    id: string;
    code: string;
    status: string;
    successfulDate?: string | null;
    referrer: { id: string; email: string };
    referredUser: { id: string; email: string };
  } | null;
  subscription?: {
    id: string;
    status: string;
    plan: { id: string; name: string; price: number; currency: string } | null;
  } | null;
}

export interface ReferralSlab {
  id: string;
  minReferrals: number;
  maxReferrals?: number | null;
  commissionPercentage: number | string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReferralSlabList {
  items: ReferralSlab[];
}

export interface AdminReferralQuery {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

export interface AdminCommissionQuery {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

export const REFERRAL_STATUSES = ['PENDING', 'SUCCESSFUL', 'INVALID', 'SUSPENDED'] as const;
export const COMMISSION_STATUSES = [
  'PENDING',
  'APPROVED',
  'PAID',
  'REJECTED',
  'CANCELLED',
] as const;

export const REFERRAL_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  SUCCESSFUL: 'Successful',
  INVALID: 'Invalid',
  SUSPENDED: 'Suspended',
};

export const COMMISSION_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  PAID: 'Paid',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

export type DateRange = 'today' | '7d' | '30d' | '90d' | '1y' | 'month' | 'custom';

/* ------------------------------------------------------------------ */
/*  Recruitment Vendor Access (RVA)                                    */
/* ------------------------------------------------------------------ */

export const RVA_CATEGORIES = [
  'VENDOR_ENABLEMENT',
  'RFP_EOI_RFQ',
  'STAFFING_RPO',
  'EXECUTIVE_SEARCH',
  'OTHER',
] as const;

export type RvaCategory = (typeof RVA_CATEGORIES)[number];

export const RVA_CATEGORY_LABELS: Record<string, string> = {
  VENDOR_ENABLEMENT: 'Vendor Enablement',
  RFP_EOI_RFQ: 'RFP / EOI / RFQ',
  STAFFING_RPO: 'Staffing & RPO',
  EXECUTIVE_SEARCH: 'Executive Search',
  OTHER: 'Other',
};

export const RVA_OPPORTUNITY_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED', 'EXPIRED'] as const;

export interface RvaOpportunity {
  id: string;
  serialNo?: number | null;
  title: string;
  description?: string | null;
  role?: string | null;
  sector?: string | null;
  category: string;
  company?: string | null;
  organization?: string | null;
  budget?: string | null;
  salary?: string | null;
  commercialValue?: string | null;
  location?: string | null;
  geography?: string | null;
  country?: string | null;
  experienceText?: string | null;
  minExperience?: number | null;
  maxExperience?: number | null;
  eligibility?: string | null;
  qualification?: string | null;
  requirements?: string | null;
  otherDetails?: string | null;
  howToApply?: string | null;
  applicationUrl?: string | null;
  applicationContact?: string | null;
  source?: string | null;
  referenceId?: string | null;
  jobId?: string | null;
  publishedDate?: string | null;
  expiryDate?: string | null;
  status: string;
  createdBy?: string | null;
  createdAt: string;
  updatedAt?: string;
  creator?: { id: string; email: string } | null;
}

export interface RvaImportPreviewRow {
  excelRow: number;
  classification: 'VALID' | 'INVALID' | 'DUPLICATE' | 'SKIPPED';
  title: string | null;
  reason: string | null;
  fields: Record<string, unknown> | null;
}

export interface RvaImportPreviewSheet {
  sheetName: string;
  status: 'IMPORTED' | 'EMPTY' | 'SKIPPED';
  matchStatus: 'matched' | 'meta';
  category: string;
  reason: string | null;
  summary: ImportSheetSummary;
  rows: RvaImportPreviewRow[];
}

export interface RvaImportPreviewResponse {
  sourceType: 'csv' | 'xlsx';
  selectedCategory: string;
  sheets: RvaImportPreviewSheet[];
  summary: ImportSheetSummary;
}

export interface RvaPlan {
  id: string;
  name: string;
  description?: string | null;
  price: number | string;
  regularPrice: number | string;
  discountPercentage: number;
  currency: string;
  currencyPrices?: PlanCurrencyPrice[];
  durationDays: number;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface RvaCoupon {
  id: string;
  code: string;
  description?: string | null;
  discountType: (typeof COUPON_DISCOUNT_TYPES)[number];
  discountValue: number;
  validFrom: string;
  validUntil: string;
  usageLimit?: number | null;
  perUserUsageLimit: number;
  appliesToAllUsers: boolean;
  isActive: boolean;
  status?: CouponStatus;
  usageCount?: number;
  remainingUsage?: number | null;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  plans?: { id: string; name: string }[];
  users?: { id: string; email: string; name?: string | null }[];
}

export interface RvaCouponUsageRow {
  id: string;
  usedAt: string;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  currency: string;
  user: { id: string; email: string; name: string | null };
  plan: { id: string; name: string };
  payment: { id: string; status: string };
  subscription: { id: string; status: string } | null;
}

export interface RvaSubscriptionPlanRef {
  id: string;
  name: string;
  durationDays: number;
  price: number;
  currency: string;
}

export interface RvaSubscription {
  id: string;
  userId: string;
  planId: string;
  startDate: string;
  endDate: string;
  status: string;
  paymentReference?: string | null;
  razorpaySubscriptionId?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt?: string;
  plan?: RvaSubscriptionPlanRef | null;
  user: { id: string; email: string; phone?: string | null };
}

export interface RvaSubscriptionDetail extends Omit<RvaSubscription, 'plan'> {
  plan?: RvaPlan | null;
  payments?: {
    id: string;
    status: string;
    amount: number | string;
    currency: string;
    createdAt: string;
  }[];
}

export interface RvaFaq {
  id: string;
  question: string;
  answer: string;
  category?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

export interface RvaOpportunityQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: string;
  country?: string;
  location?: string;
  sector?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface RvaSubscriptionQuery {
  page?: number;
  limit?: number;
  status?: string;
  planId?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface RvaAnalyticsOverview {
  vault: string;
  totalOpportunities: number;
  publishedOpportunities: number;
  draftOpportunities: number;
  archivedOpportunities: number;
  totalPlans: number;
  activePlans: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  pendingSubscriptions: number;
  failedSubscriptions: number;
  cancelledSubscriptions: number;
  totalEnrollments: number;
  periodEnrollments: number;
  grossRevenue: number;
  periodRevenue: number;
  refundedCount: number;
  refundedAmount: number;
}

export interface RvaRevenueData {
  vault: string;
  totalRevenue: number;
  periodRevenue: number;
  timeline: RevenueTimeline[];
}

export interface RvaOpportunityAnalytics {
  vault: string;
  publishedInPeriod: number;
  byCategory: { category: string; count: number }[];
  byStatus: { status: string; count: number }[];
}

export interface RvaSubscriptionAnalytics {
  vault: string;
  newInPeriod: number;
  byPlan: { planId: string; planName: string | null; durationDays: number | null; count: number }[];
  byStatus: { status: string; count: number }[];
}

export interface AnalyticsOverview {
  totalUsers: number;
  newUsers: number;
  totalSubscriptions: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  cancelledSubscriptions: number;
  pendingSubscriptions: number;
  failedSubscriptions: number;
  totalOpportunities: number;
  publishedOpportunities: number;
  totalPlans: number;
  activePlans: number;
  totalVaults: number;
  activeVaults: number;
  grossRevenue: number;
  monthlyRevenue: number;
  refundedCount: number;
  refundedAmount: number;
  referralRegistrations: number;
  periodReferralRegistrations: number;
  successfulReferrals: number;
  pendingReferrals: number;
  totalCommissions: number;
  periodCommissions: number;
  totalResumes: number;
  periodResumes: number;
}

export interface RevenueTimeline {
  period: string;
  revenue: number;
  paymentCount: number;
}

export interface RevenueData {
  totalRevenue: number;
  periodRevenue: number;
  refundedCount: number;
  refundedAmount: number;
  timeline: RevenueTimeline[];
}

export interface VaultAnalytics {
  id: string;
  name: string;
  type: string;
  status: string;
  purchases: number;
  activeUsers: number;
  revenue: number;
  percentageShare: number;
}

export interface OpportunityAnalytics {
  byCategory: { category: string; count: number }[];
  byEmploymentType: { type: string; count: number }[];
  byStatus: { status: string; count: number }[];
  byCountry: { country: string; count: number }[];
  newInPeriod: number;
}

export interface RecentUser {
  id: string;
  email: string;
  name: string | null;
  roles: string[];
  createdAt: string;
}

export interface RecentSubscription {
  id: string;
  userId: string;
  userName: string | null;
  userEmail: string;
  planName: string;
  status: string;
  startDate: string;
  endDate: string;
  createdAt: string;
}

export interface RecentOpportunity {
  id: string;
  title: string;
  company: string | null;
  category: string;
  status: string;
  location: string | null;
  createdAt: string;
}

export interface TopVault {
  id: string;
  name: string;
  activeUsers: number;
}

export interface UsersAnalytics {
  recentUsers: RecentUser[];
  recentSubscriptions: RecentSubscription[];
  recentOpportunities: RecentOpportunity[];
  topVaults: TopVault[];
}

export interface TrendPoint {
  period: string;
  count: number;
}

export interface UserTrendData {
  totalUsers: number;
  newUsers: number;
  timeline: TrendPoint[];
}

export interface RecentReferral {
  id: string;
  code: string;
  status: string;
  createdAt: string;
  successfulDate: string | null;
  referrerName: string | null;
  referrerEmail: string;
  referredName: string | null;
  referredEmail: string;
}

export interface ReferralAnalytics {
  totalReferrals: number;
  periodReferrals: number;
  byStatus: {
    successful: number;
    pending: number;
    invalid: number;
    suspended: number;
  };
  recentReferrals: RecentReferral[];
}

export interface CommissionStatusBreakdown {
  status: string;
  count: number;
  amount: number;
}

export interface CommissionAnalytics {
  totalCommissions: number;
  totalCount: number;
  periodCommissions: number;
  periodCount: number;
  byStatus: CommissionStatusBreakdown[];
}

export interface ResumeStatusBreakdown {
  status: string;
  count: number;
}

export interface ResumeAnalytics {
  totalResumes: number;
  periodResumes: number;
  byUploadStatus: ResumeStatusBreakdown[];
  timeline: TrendPoint[];
}

export enum AdminResumeSource {
  ALL = 'ALL',
  AUTHENTICATED = 'AUTHENTICATED',
  GUEST = 'GUEST',
}

export enum AdminResumeSortBy {
  UPLOADED_AT = 'uploadedAt',
  FILE_NAME = 'originalName',
  FILE_SIZE = 'fileSize',
  FILE_TYPE = 'fileType',
  UPLOAD_STATUS = 'uploadStatus',
}

export interface AdminResumeCandidateProfile {
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  location?: string | null;
  totalExperienceMonths?: number | null;
  currentJobTitle?: string | null;
  currentCompany?: string | null;
  skills?: string[];
  workExperience?: Array<{
    company: string;
    jobTitle?: string;
    startDate?: string;
    endDate?: string;
    isCurrent: boolean;
  }>;
  education?: Array<{
    qualification: string;
    institution?: string;
    startYear?: number | null;
    endYear?: number | null;
  }>;
  certifications?: Array<{
    name: string;
    issuer?: string;
    issueYear?: number | null;
  }>;
  industries?: string[];
  functionalAreas?: string[];
}

export interface AdminResume {
  id: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  storageProvider: string;
  uploadStatus: string;
  uploadedAt: string;
  processedAt?: string | null;
  source: 'AUTHENTICATED' | 'GUEST';
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  user?: {
    id: string;
    email: string;
    fullName?: string | null;
  };
  candidateProfile?: AdminResumeCandidateProfile;
  fileExists: boolean;
  extractionError?: string;
}

export interface AdminResumeQuery {
  page?: number;
  limit?: number;
  search?: string;
  source?: AdminResumeSource;
  fileType?: string;
  uploadStatus?: string;
  processingStatus?: string;
  uploadedAfter?: string;
  uploadedBefore?: string;
  sortBy?: AdminResumeSortBy;
  sortOrder?: 'asc' | 'desc';
  includeProfile?: boolean;
}

export interface AdminResumePaginatedResponse {
  data: AdminResume[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export type NewsletterSubscriberStatus = 'SUBSCRIBED' | 'UNSUBSCRIBED';

export interface NewsletterSubscriber {
  id: string;
  email: string;
  status: NewsletterSubscriberStatus;
  subscribedAt: string;
  unsubscribedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsletterSubscriberStats {
  total: number;
  subscribed: number;
  unsubscribed: number;
}

export type OfferType = 'FIXED_BUNDLE' | 'PICK_N_BUNDLE' | 'PROMO_DISCOUNT';
export type OfferPricingMode = 'FIXED_PRICE' | 'PERCENTAGE_DISCOUNT' | 'FIXED_DISCOUNT';

export interface OfferCurrencyPrice {
  id?: string;
  currency: string;
  bundlePrice: number | null;
  discountValue: number | null;
}

export interface AdminBundleOffer {
  id: string;
  title: string;
  code: string;
  subtitle: string;
  badgeText: string;
  type: OfferType;
  pricingMode: OfferPricingMode;
  bundlePrice: number | null;
  discountValue: number | null;
  currency: string;
  currencyPrices?: OfferCurrencyPrice[];
  durationDays: number;
  minVaults: number;
  maxVaults: number | null;
  vaultIds: string[];
  validFrom: string;
  validUntil: string;
  usageLimit: number | null;
  usageCount?: number;
  remainingUsage?: number | null;
  perUserUsageLimit: number;
  allowCouponStacking: boolean;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}
