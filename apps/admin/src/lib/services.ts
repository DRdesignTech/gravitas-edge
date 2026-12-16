import { api, uploadFile, apiFetchBlob } from './api';
import {
  AdminBundleOffer,
  AdminSubscription,
  Coupon,
  CouponUsageRow,
  RvaCoupon,
  RvaCouponUsageRow,
  ImportPreviewResponse,
  Opportunity,
  PaginatedResult,
  SubscriptionPlan,
  User,
  Vault,
  ExperienceLevel,
  DateRange,
  AnalyticsOverview,
  RevenueData,
  VaultAnalytics,
  OpportunityAnalytics,
  UsersAnalytics,
  Referral,
  ReferralCommission,
  ReferralSlab,
  ReferralSlabList,
  AdminReferralQuery,
  AdminCommissionQuery,
  UserTrendData,
  ReferralAnalytics,
  CommissionAnalytics,
  ResumeAnalytics,
  Testimonial,
  RvaFaq,
  RvaOpportunity,
  RvaOpportunityAnalytics,
  RvaOpportunityQuery,
  RvaImportPreviewResponse,
  RvaPlan,
  RvaSubscription,
  RvaSubscriptionAnalytics,
  RvaSubscriptionDetail,
  RvaSubscriptionQuery,
  RvaRevenueData,
  RvaAnalyticsOverview,
  AdminResume,
  AdminResumeQuery,
  AdminResumePaginatedResponse,
} from './types';

export interface UserQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  role?: string;
}

export interface VaultQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface PlanQuery {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  archived?: boolean;
}

export interface SubscriptionQuery {
  page?: number;
  limit?: number;
  userId?: string;
  status?: string;
}

export interface CouponQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface OpportunityQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  category?: string;
  country?: string;
  location?: string;
  industry?: string;
  employmentType?: string;
  jobId?: string;
  vaultId?: string;
  publishedAfter?: string;
  publishedBefore?: string;
  expiryAfter?: string;
  expiryBefore?: string;
  createdAfter?: string;
  createdBefore?: string;
  sortBy?: string;
  sortOrder?: string;
}

export interface OpportunityBulkDelete {
  ids?: string[];
  mode: 'archive' | 'permanent';
  confirmAll?: true;
  search?: string;
  status?: string;
  category?: string;
  country?: string;
  location?: string;
  industry?: string;
  employmentType?: string;
  vaultId?: string;
  publishedAfter?: string;
  publishedBefore?: string;
  expiryAfter?: string;
  expiryBefore?: string;
  createdAfter?: string;
  createdBefore?: string;
}

const qs = (params: Record<string, any>) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  });
  const str = p.toString();
  return str ? `?${str}` : '';
};

export function adminListUsers(query: UserQuery = {}) {
  return api.get<PaginatedResult<User>>(`/admin/users${qs(query)}`);
}

export function adminGetUser(id: string) {
  return api.get<User>(`/admin/users/${id}`);
}

export function adminUpdateUser(id: string, body: { status?: string; roles?: string[] }) {
  return api.patch<User>(`/admin/users/${id}`, body);
}

export function adminCreateUser(body: {
  email: string;
  password: string;
  role?: string;
  status?: string;
  planId?: string;
  vaultId?: string;
}) {
  return api.post<User>(`/admin/users`, body);
}

export function adminDeleteUser(id: string) {
  return api.del(`/admin/users/${id}`);
}

export function adminListVaults(query: VaultQuery = {}) {
  return api.get<PaginatedResult<Vault>>(`/admin/vaults${qs(query)}`);
}

export function adminGetVault(id: string) {
  return api.get<Vault>(`/admin/vaults/${id}`);
}

export function adminCreateVault(body: Partial<Vault>) {
  return api.post<Vault>('/admin/vaults', body);
}

export function adminUpdateVault(id: string, body: Partial<Vault>) {
  return api.patch<Vault>(`/admin/vaults/${id}`, body);
}

export function adminDeleteVault(id: string) {
  return api.del(`/admin/vaults/${id}`);
}

export function adminDeleteVaultPermanent(id: string) {
  return api.del(`/admin/vaults/${id}/permanent`);
}

export function adminRestoreVault(id: string) {
  return api.post<Vault>(`/admin/vaults/${id}/restore`);
}

export function adminLinkVaultExperienceLevel(vaultId: string, experienceLevelId: string) {
  return api.post<ExperienceLevel[]>(`/admin/vaults/${vaultId}/experience-levels`, {
    experienceLevelId,
  });
}

export function adminUnlinkVaultExperienceLevel(vaultId: string, experienceLevelId: string) {
  return api.del<ExperienceLevel[]>(
    `/admin/vaults/${vaultId}/experience-levels/${experienceLevelId}`,
  );
}

export function adminListExperienceLevels() {
  return api.get<ExperienceLevel[]>('/admin/experience-levels');
}

export function adminCreateExperienceLevel(body: Partial<ExperienceLevel>) {
  return api.post<ExperienceLevel>('/admin/experience-levels', body);
}

export function adminUpdateExperienceLevel(id: string, body: Partial<ExperienceLevel>) {
  return api.patch<ExperienceLevel>(`/admin/experience-levels/${id}`, body);
}

export function adminDeleteExperienceLevel(id: string) {
  return api.del(`/admin/experience-levels/${id}`);
}

export function adminListTestimonials() {
  return api.get<Testimonial[]>('/admin/testimonials');
}

export function adminCreateTestimonial(body: Partial<Testimonial>) {
  return api.post<Testimonial>('/admin/testimonials', body);
}

export function adminUpdateTestimonial(id: string, body: Partial<Testimonial>) {
  return api.patch<Testimonial>(`/admin/testimonials/${id}`, body);
}

export function adminDeleteTestimonial(id: string) {
  return api.del(`/admin/testimonials/${id}`);
}

export function adminListPlans(query: PlanQuery = {}) {
  return api.get<PaginatedResult<SubscriptionPlan>>(`/admin/subscription-plans${qs(query)}`);
}

export function adminGetPlan(id: string) {
  return api.get<SubscriptionPlan>(`/admin/subscription-plans/${id}`);
}

export interface UpsertPlanPayload {
  name?: string;
  description?: string;
  price?: number;
  regularPrice?: number;
  currency?: string;
  currencyPrices?: Array<{
    currency: string;
    price: number;
    regularPrice?: number;
  }>;
  durationDays?: number;
  isActive?: boolean;
  vaultId?: string;
}

export function adminCreatePlan(body: UpsertPlanPayload) {
  return api.post<SubscriptionPlan>('/admin/subscription-plans', body);
}

export function adminUpdatePlan(id: string, body: UpsertPlanPayload) {
  return api.patch<SubscriptionPlan>(`/admin/subscription-plans/${id}`, body);
}

export function adminDeletePlan(id: string) {
  return api.del(`/admin/subscription-plans/${id}`);
}

export function adminDeletePlanPermanent(id: string) {
  return api.del(`/admin/subscription-plans/${id}/permanent`);
}

export function adminRestorePlan(id: string) {
  return api.post<SubscriptionPlan>(`/admin/subscription-plans/${id}/restore`);
}

export function adminLinkPlanVault(planId: string, vaultId: string) {
  return api.post<Vault[]>(`/admin/subscription-plans/${planId}/vaults`, { vaultId });
}

export function adminUnlinkPlanVault(planId: string, vaultId: string) {
  return api.del<Vault[]>(`/admin/subscription-plans/${planId}/vaults/${vaultId}`);
}

export function adminListSubscriptions(query: SubscriptionQuery = {}) {
  return api.get<PaginatedResult<AdminSubscription>>(`/admin/subscriptions${qs(query)}`);
}

export function adminListCoupons(query: CouponQuery = {}) {
  return api.get<PaginatedResult<Coupon>>(`/admin/coupons${qs(query)}`);
}

export function adminGetCoupon(id: string) {
  return api.get<Coupon>(`/admin/coupons/${id}`);
}

export function adminCreateCoupon(body: Record<string, unknown>) {
  return api.post<Coupon>('/admin/coupons', body);
}

export function adminUpdateCoupon(id: string, body: Record<string, unknown>) {
  return api.patch<Coupon>(`/admin/coupons/${id}`, body);
}

export function adminDeleteCoupon(id: string) {
  return api.del(`/admin/coupons/${id}`);
}

export function adminDeleteCouponPermanent(id: string) {
  return api.del(`/admin/coupons/${id}/permanent`);
}

export function adminRestoreCoupon(id: string) {
  return api.post<Coupon>(`/admin/coupons/${id}/restore`);
}

export function adminListCouponUsages(id: string, query: { page?: number; limit?: number } = {}) {
  return api.get<PaginatedResult<CouponUsageRow>>(`/admin/coupons/${id}/usages${qs(query)}`);
}

export function adminGetSubscription(id: string) {
  return api.get<AdminSubscription>(`/admin/subscriptions/${id}`);
}

export function adminGrantVaultAccess(body: {
  subscriptionId: string;
  vaultId: string;
  razorpayPaymentId: string;
}) {
  return api.post<AdminSubscription & { vaultAccess: { vaultId: string }[] }>(
    '/admin/subscriptions/access-grant',
    body,
  );
}

export function adminManualVaultGrant(body: {
  userId: string;
  planId: string;
  vaultId: string;
  reason: string;
  requestId: string;
}) {
  return api.post<AdminSubscription & { vaultAccess: { vaultId: string }[] }>(
    '/admin/subscriptions/admin-grant',
    body,
  );
}

export function adminListOpportunities(query: OpportunityQuery = {}) {
  return api.get<PaginatedResult<Opportunity>>(`/admin/opportunities${qs(query)}`);
}

export function adminGetOpportunity(id: string) {
  return api.get<Opportunity>(`/admin/opportunities/${id}`);
}

export function adminCreateOpportunity(
  body: Partial<Opportunity> & { vaultIds?: string[]; experienceLevelIds?: string[] },
) {
  return api.post<Opportunity>('/admin/opportunities', body);
}

export function adminUpdateOpportunity(
  id: string,
  body: Partial<Opportunity> & { vaultIds?: string[]; experienceLevelIds?: string[] },
) {
  return api.patch<Opportunity>(`/admin/opportunities/${id}`, body);
}

export function adminDeleteOpportunity(id: string) {
  return api.del(`/admin/opportunities/${id}`);
}

export function adminDeleteOpportunityPermanent(id: string) {
  return api.del(`/admin/opportunities/${id}/permanent`);
}

export function adminBulkDeleteOpportunities(body: OpportunityBulkDelete) {
  return api.post<{ mode: 'archive' | 'permanent'; count: number }>(
    '/admin/opportunities/bulk-delete',
    body,
  );
}

export function adminListReferrals(query: AdminReferralQuery = {}) {
  return api.get<PaginatedResult<Referral>>(`/admin/referrals${qs(query)}`);
}

export function adminGetReferral(id: string) {
  return api.get<Referral>(`/admin/referrals/${id}`);
}

export function adminSuspendReferral(id: string, body: { reason: string }) {
  return api.post<Referral>(`/admin/referrals/${id}/suspend`, body);
}

export function adminListCommissions(query: AdminCommissionQuery = {}) {
  return api.get<PaginatedResult<ReferralCommission>>(`/admin/commissions${qs(query)}`);
}

export function adminGetCommission(id: string) {
  return api.get<ReferralCommission>(`/admin/commissions/${id}`);
}

export function adminApproveCommission(id: string, body: { note?: string } = {}) {
  return api.post<ReferralCommission>(`/admin/commissions/${id}/approve`, body);
}

export function adminRejectCommission(id: string, body: { reason: string }) {
  return api.post<ReferralCommission>(`/admin/commissions/${id}/reject`, body);
}

export function adminPayCommission(id: string, body: { payoutReference?: string } = {}) {
  return api.post<ReferralCommission>(`/admin/commissions/${id}/pay`, body);
}

export function adminCancelCommission(id: string, body: { reason?: string } = {}) {
  return api.post<ReferralCommission>(`/admin/commissions/${id}/cancel`, body);
}

export function adminListReferralSlabs() {
  return api.get<ReferralSlabList>('/admin/referral-slabs');
}

export function adminUpdateReferralSlab(id: string, body: Partial<ReferralSlab>) {
  return api.patch<ReferralSlab>(`/admin/referral-slabs/${id}`, body);
}

export function adminImportOpportunities(
  file: File,
  vaultId: string,
  defaultStatus?: string,
  selections?: Array<{ sheetName: string; include: boolean }>,
) {
  return uploadFile<{
    imported: number;
    failed: number;
    skipped: number;
    errors: Array<{ row: number; title?: string; error: string }>;
  }>('/admin/opportunities/import', file, {
    vaultId,
    ...(defaultStatus ? { defaultStatus } : {}),
    ...(selections ? { selections: JSON.stringify(selections) } : {}),
  });
}

export function adminPreviewImport(file: File, vaultId: string, defaultStatus?: string) {
  return uploadFile<ImportPreviewResponse>('/admin/opportunities/import/preview', file, {
    vaultId,
    ...(defaultStatus ? { defaultStatus } : {}),
  });
}

export function adminAnalyticsOverview(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<AnalyticsOverview>(
    `/admin/analytics/overview${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminAnalyticsRevenue(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<RevenueData>(`/admin/analytics/revenue${analyticsQs(range, startDate, endDate)}`);
}

export function adminAnalyticsVaults(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<VaultAnalytics[]>(
    `/admin/analytics/vaults${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminAnalyticsOpportunities(
  range: DateRange,
  startDate?: string,
  endDate?: string,
) {
  return api.get<OpportunityAnalytics>(
    `/admin/analytics/opportunities${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminAnalyticsUsers(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<UsersAnalytics>(`/admin/analytics/users${analyticsQs(range, startDate, endDate)}`);
}

export function adminAnalyticsUserTrend(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<UserTrendData>(
    `/admin/analytics/user-trend${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminAnalyticsReferrals(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<ReferralAnalytics>(
    `/admin/analytics/referrals${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminAnalyticsCommissions(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<CommissionAnalytics>(
    `/admin/analytics/commissions${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminAnalyticsResumes(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<ResumeAnalytics>(
    `/admin/analytics/resumes${analyticsQs(range, startDate, endDate)}`,
  );
}

function analyticsQs(range: DateRange, startDate?: string, endDate?: string) {
  const p = new URLSearchParams();
  p.set('range', range);
  if (startDate) p.set('startDate', startDate);
  if (endDate) p.set('endDate', endDate);
  return `?${p.toString()}`;
}

/* ------------------------------------------------------------------ */
/*  Recruitment Vendor Access (RVA)                                    */
/* ------------------------------------------------------------------ */

export function adminListRvaOpportunities(query: RvaOpportunityQuery = {}) {
  return api.get<PaginatedResult<RvaOpportunity>>(
    `/admin/recruitment-vendor/opportunities${qs(query)}`,
  );
}

export function adminGetRvaOpportunity(id: string) {
  return api.get<RvaOpportunity>(`/admin/recruitment-vendor/opportunities/${id}`);
}

export function adminCreateRvaOpportunity(body: Partial<RvaOpportunity>) {
  return api.post<RvaOpportunity>('/admin/recruitment-vendor/opportunities', body);
}

export function adminUpdateRvaOpportunity(id: string, body: Partial<RvaOpportunity>) {
  return api.patch<RvaOpportunity>(`/admin/recruitment-vendor/opportunities/${id}`, body);
}

export function adminArchiveRvaOpportunity(id: string) {
  return api.del(`/admin/recruitment-vendor/opportunities/${id}`);
}

export function adminDeleteRvaOpportunityPermanent(id: string) {
  return api.del(`/admin/recruitment-vendor/opportunities/${id}/permanent`);
}

export function adminImportRvaOpportunities(file: File, category?: string, defaultStatus?: string) {
  return uploadFile<{
    imported: number;
    failed: number;
    skipped: number;
    errors: Array<{ row: number; title?: string; error: string }>;
  }>('/admin/recruitment-vendor/opportunities/import', file, {
    ...(category ? { category } : {}),
    ...(defaultStatus ? { defaultStatus } : {}),
  });
}

export function adminPreviewRvaImport(file: File, category?: string, defaultStatus?: string) {
  return uploadFile<RvaImportPreviewResponse>(
    '/admin/recruitment-vendor/opportunities/import/preview',
    file,
    {
      ...(category ? { category } : {}),
      ...(defaultStatus ? { defaultStatus } : {}),
    },
  );
}

export function adminListRvaCoupons(query: CouponQuery = {}) {
  return api.get<PaginatedResult<RvaCoupon>>(`/admin/recruitment-vendor/coupons${qs(query)}`);
}

export function adminGetRvaCoupon(id: string) {
  return api.get<RvaCoupon>(`/admin/recruitment-vendor/coupons/${id}`);
}

export function adminCreateRvaCoupon(body: Record<string, unknown>) {
  return api.post<RvaCoupon>('/admin/recruitment-vendor/coupons', body);
}

export function adminUpdateRvaCoupon(id: string, body: Record<string, unknown>) {
  return api.patch<RvaCoupon>(`/admin/recruitment-vendor/coupons/${id}`, body);
}

export function adminDeleteRvaCoupon(id: string) {
  return api.del(`/admin/recruitment-vendor/coupons/${id}`);
}

export function adminDeleteRvaCouponPermanent(id: string) {
  return api.del(`/admin/recruitment-vendor/coupons/${id}/permanent`);
}

export function adminRestoreRvaCoupon(id: string) {
  return api.post<RvaCoupon>(`/admin/recruitment-vendor/coupons/${id}/restore`);
}

export function adminListRvaCouponUsages(
  id: string,
  query: { page?: number; limit?: number } = {},
) {
  return api.get<PaginatedResult<RvaCouponUsageRow>>(
    `/admin/recruitment-vendor/coupons/${id}/usages${qs(query)}`,
  );
}

export function adminListRvaPlans() {
  return api.get<RvaPlan[]>('/admin/recruitment-vendor/plans');
}

export function adminGetRvaPlan(id: string) {
  return api.get<RvaPlan>(`/admin/recruitment-vendor/plans/${id}`);
}

export function adminCreateRvaPlan(body: Partial<RvaPlan>) {
  return api.post<RvaPlan>('/admin/recruitment-vendor/plans', body);
}

export function adminUpdateRvaPlan(id: string, body: Partial<RvaPlan>) {
  return api.patch<RvaPlan>(`/admin/recruitment-vendor/plans/${id}`, body);
}

export function adminArchiveRvaPlan(id: string) {
  return api.del(`/admin/recruitment-vendor/plans/${id}`);
}

export function adminListRvaFaqs() {
  return api.get<RvaFaq[]>('/admin/recruitment-vendor/faqs');
}

export function adminCreateRvaFaq(body: Partial<RvaFaq>) {
  return api.post<RvaFaq>('/admin/recruitment-vendor/faqs', body);
}

export function adminUpdateRvaFaq(id: string, body: Partial<RvaFaq>) {
  return api.patch<RvaFaq>(`/admin/recruitment-vendor/faqs/${id}`, body);
}

export function adminArchiveRvaFaq(id: string) {
  return api.del(`/admin/recruitment-vendor/faqs/${id}`);
}

export function adminGrantRvaAccess(input: { email: string; planId: string; reason: string }) {
  return api.post<{ id: string; created: boolean }>(
    '/admin/recruitment-vendor/subscriptions/grant',
    input,
  );
}

export function adminListRvaSubscriptions(query: RvaSubscriptionQuery = {}) {
  return api.get<PaginatedResult<RvaSubscription>>(
    `/admin/recruitment-vendor/subscriptions${qs(query)}`,
  );
}

export function adminGetRvaSubscription(id: string) {
  return api.get<RvaSubscriptionDetail>(`/admin/recruitment-vendor/subscriptions/${id}`);
}

export function adminRvaAnalyticsOverview(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<RvaAnalyticsOverview>(
    `/admin/recruitment-vendor/analytics/overview${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminRvaAnalyticsRevenue(range: DateRange, startDate?: string, endDate?: string) {
  return api.get<RvaRevenueData>(
    `/admin/recruitment-vendor/analytics/revenue${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminRvaAnalyticsOpportunities(
  range: DateRange,
  startDate?: string,
  endDate?: string,
) {
  return api.get<RvaOpportunityAnalytics>(
    `/admin/recruitment-vendor/analytics/opportunities${analyticsQs(range, startDate, endDate)}`,
  );
}

export function adminRvaAnalyticsSubscriptions(
  range: DateRange,
  startDate?: string,
  endDate?: string,
) {
  return api.get<RvaSubscriptionAnalytics>(
    `/admin/recruitment-vendor/analytics/subscriptions${analyticsQs(range, startDate, endDate)}`,
  );
}

/* ------------------------------------------------------------------ */
/*  Admin Resumes                                                      */
/* ------------------------------------------------------------------ */

export function adminListResumes(query: AdminResumeQuery = {}) {
  return api.get<AdminResumePaginatedResponse>(`/admin/resumes${qs(query)}`);
}

export function adminGetResume(id: string, includeProfile = false) {
  const params = includeProfile ? '?includeProfile=true' : '';
  return api.get<AdminResume>(`/admin/resumes/${id}${params}`);
}

export function adminDownloadResume(id: string) {
  return apiFetchBlob(`/admin/resumes/${id}/download`);
}

export function adminExtractResume(id: string) {
  return api.post<{ success: boolean; data: any }>(`/admin/resumes/${id}/extract`);
}

export function adminDeleteResume(id: string) {
  return api.del<{ message: string }>(`/admin/resumes/${id}`);
}

export function adminGetNewsletterStats() {
  return api.get<import('./types').NewsletterSubscriberStats>('/admin/newsletter/stats');
}

export function adminListNewsletterSubscribers(query?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: import('./types').NewsletterSubscriberStatus;
}) {
  const params = new URLSearchParams();
  if (query?.page) params.set('page', String(query.page));
  if (query?.limit) params.set('limit', String(query.limit));
  if (query?.search?.trim()) params.set('search', query.search.trim());
  if (query?.status) params.set('status', query.status);
  const suffix = params.toString() ? `?${params.toString()}` : '';
  return api.get<import('./types').PaginatedResult<import('./types').NewsletterSubscriber>>(
    `/admin/newsletter/subscribers${suffix}`,
  );
}

export function adminUpdateNewsletterSubscriberStatus(
  id: string,
  status: import('./types').NewsletterSubscriberStatus,
) {
  return api.patch<import('./types').NewsletterSubscriber>(
    `/admin/newsletter/subscribers/${id}/status`,
    { status },
  );
}

/* ------------------------------------------------------------------ */
/*  Admin Bundle Offers                                                */
/* ------------------------------------------------------------------ */

export interface OfferQuery {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  status?: string;
}

export function adminListOffers(query: OfferQuery = {}) {
  return api.get<PaginatedResult<AdminBundleOffer>>(`/admin/offers${qs(query)}`);
}

export function adminGetOffer(id: string) {
  return api.get<AdminBundleOffer>(`/admin/offers/${id}`);
}

export function adminCreateOffer(body: Record<string, unknown>) {
  return api.post<AdminBundleOffer>('/admin/offers', body);
}

export function adminUpdateOffer(id: string, body: Record<string, unknown>) {
  return api.patch<AdminBundleOffer>(`/admin/offers/${id}`, body);
}

export function adminDeleteOffer(id: string) {
  return api.del<{ message: string }>(`/admin/offers/${id}`);
}
