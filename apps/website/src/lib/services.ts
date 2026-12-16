import { api, apiFetch, uploadFile } from './api';
import {
  AiChatAction,
  AiChatMessage,
  AiChatResponse,
  OpportunityInsightsResponse,
  AvailableCouponsResult,
  BundleOfferRecord,
  CommissionItem,
  CommissionQuery,
  CommissionStatistics,
  CandidateProfileDetail,
  ConfirmPurchaseResult,
  CouponValidationResult,
  ExperienceLevel,
  GuestResumeInfo,
  NewsletterSubscribeResponse,
  NewsletterUnsubscribeResponse,
  Opportunity,
  OpportunityQuery,
  PaginatedResult,
  PaymentSession,
  PricingGroup,
  PublicActivityToastItem,
  PurchaseResult,
  ReferralCode,
  ReferralItem,
  ReferralQuery,
  ReferralSummary,
  Resume,
  RvaAccessInfo,
  RvaConfirmResult,
  RvaFaq,
  RvaOpportunity,
  RvaOverview,
  RvaPaymentSession,
  RvaPlan,
  RvaPurchaseResult,
  Subscription,
  SubscriptionPlan,
  User,
  UserProfile,
  Vault,
  VaultOpportunityCount,
  VerifySubscriptionPayload,
  VerifySubscriptionResult,
} from './types';

export function fetchOpportunities(query: OpportunityQuery = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return api.get<PaginatedResult<Opportunity>>(`/opportunities${qs ? `?${qs}` : ''}`);
}

export function fetchOpportunity(id: string) {
  return api.get<Opportunity>(`/opportunities/${id}`);
}

export function fetchVaults() {
  return api.get<Vault[]>('/vaults');
}

export function fetchExperienceLevels() {
  return api.get<ExperienceLevel[]>('/experience-levels');
}

export async function fetchVaultById(id: string): Promise<Vault | null> {
  try {
    return await api.get<Vault>(`/vaults/${id}`);
  } catch {
    return null;
  }
}

export function fetchMySubscriptions() {
  return api.get<Subscription[]>('/subscriptions/me');
}

export function fetchMyActiveSubscriptions() {
  return api.get<Subscription[]>('/subscriptions/me/active');
}

export function fetchMyProfile(): Promise<UserProfile | null> {
  return api.get<UserProfile | null>('/users/me/profile');
}

export function fetchMyCandidateProfile(): Promise<{
  profile: UserProfile | null;
  candidateProfile: CandidateProfileDetail | null;
}> {
  return api.get<{
    profile: UserProfile | null;
    candidateProfile: CandidateProfileDetail | null;
  }>('/users/me/candidate-profile');
}

export async function fetchMyResumes(): Promise<Resume[]> {
  const res = await api.get<{ data: Resume[]; meta: PaginatedResult<Resume>['meta'] }>('/resumes');
  return res?.data ?? [];
}

export function processMyResume(id: string): Promise<Resume> {
  return api.post<Resume>(`/resumes/${encodeURIComponent(id)}/process`);
}

export function updateMyProfile(dto: Partial<UserProfile> & { confirmExtractedProfile?: boolean }) {
  return api.patch<User>('/users/me/profile', dto);
}

export function uploadProfileImage(file: File) {
  return uploadFile<User>('/users/me/profile-image', file);
}

export function uploadResume(file: File, guestDetails?: GuestResumeDetails) {
  const formData = new FormData();
  formData.append('resume', file);
  if (guestDetails) {
    formData.append('fullName', guestDetails.fullName);
    formData.append('email', guestDetails.email);
    if (guestDetails.phone) formData.append('phone', guestDetails.phone);
  }
  return apiFetch<Resume | GuestResumeResult>('/resumes', { method: 'POST', body: formData });
}

export function uploadGuestResume(file: File, details: GuestResumeDetails) {
  return uploadResume(file, details) as Promise<GuestResumeResult>;
}

export interface ExtractedResumeContact {
  fullName: string | null;
  email: string | null;
  phone: string | null;
  location?: string | null;
  totalExperienceMonths?: number | null;
  yearsExperience?: number | null;
  monthsExperience?: number | null;
  currentJobTitle?: string | null;
  currentCompany?: string | null;
  skills?: string[];
  parserVersion?: string;
}

export function extractResumeContact(file: File) {
  return uploadFile<ExtractedResumeContact>('/resumes/extract-contact', file, 'resume');
}

export function getGuestResume(token: string) {
  return api.get<{ resume: GuestResumeInfo }>(`/resumes/guest/${encodeURIComponent(token)}`);
}

export function replaceGuestResume(token: string, file: File) {
  return uploadFile<{ resume: GuestResumeInfo }>(
    `/resumes/guest/${encodeURIComponent(token)}`,
    file,
    'resume',
    'PUT',
  );
}

export function linkGuestResume(token: string) {
  return api.post<{ message: string; resumeId: string }>(
    `/resumes/guest/${encodeURIComponent(token)}/link`,
  );
}

export interface GuestResumeDetails {
  fullName: string;
  email: string;
  phone?: string;
}

export interface GuestResumeResult {
  token: string;
  resume: GuestResumeInfo;
}

export function removeProfileImage() {
  return api.delete<User>('/users/me/profile-image');
}

export function fetchMe() {
  return api.get<User>('/users/me');
}

export function fetchPublicPlans() {
  return api.get<SubscriptionPlan[]>('/subscriptions/plans');
}

export function fetchPublicPricing() {
  return api.get<PricingGroup[]>('/subscriptions/pricing');
}

export function fetchPublicOffers() {
  return api.get<BundleOfferRecord[]>('/subscriptions/offers');
}

export function purchaseBundleOffer(payload: {
  offerId: string;
  selectedVaultIds?: string[];
  durationDays?: number;
  currency?: string;
}) {
  return api.post<PurchaseResult>('/subscriptions/offers/purchase', payload);
}

export function purchasePlan(
  planId: string,
  vaultId?: string,
  couponCode?: string,
  recurring?: boolean,
) {
  return api.post<PurchaseResult>('/subscriptions/purchase', {
    planId,
    ...(vaultId ? { vaultId } : {}),
    ...(couponCode ? { couponCode } : {}),
    ...(recurring ? { recurring: true } : {}),
  });
}

export function validateCoupon(couponCode: string, planId: string) {
  return api.post<CouponValidationResult>('/coupons/validate', { couponCode, planId });
}

export function fetchAvailableCoupons(planId: string) {
  return api.get<AvailableCouponsResult>(`/coupons/available?planId=${encodeURIComponent(planId)}`);
}

export function verifyPayment(payload: {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  paymentId: string;
}) {
  return api.post<ConfirmPurchaseResult>('/subscriptions/purchase/verify', payload);
}

export function verifySubscriptionPayment(payload: VerifySubscriptionPayload) {
  return api.post<VerifySubscriptionResult>('/subscriptions/purchase/verify-subscription', payload);
}

export function confirmPurchase(paymentId: string) {
  return api.post<ConfirmPurchaseResult>('/subscriptions/purchase/confirm', { paymentId });
}

export function failPayment(paymentId: string) {
  return api.post<{ paymentId: string; status: string }>('/subscriptions/purchase/fail', {
    paymentId,
  });
}

export function fetchPaymentSession(paymentId: string) {
  return api.get<PaymentSession>(`/subscriptions/payments/${paymentId}`);
}

// ── Referral services ──────────────────────────────────────────────

export function generateReferralCode() {
  return api.post<ReferralCode>('/referrals');
}

export function fetchReferralSummary() {
  return api.get<ReferralSummary>('/referrals/me');
}

export function fetchMyReferrals(query: ReferralQuery = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return api.get<PaginatedResult<ReferralItem>>(`/referrals/me/referrals${qs ? `?${qs}` : ''}`);
}

export function fetchMyCommissions(query: CommissionQuery = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return api.get<PaginatedResult<CommissionItem>>(`/referrals/me/commissions${qs ? `?${qs}` : ''}`);
}

export function fetchCommissionStatistics() {
  return api.get<CommissionStatistics>('/referrals/me/statistics');
}

// ── Recruitment Vendor Access (RVA) services ───────────────────────

/** Aggregated landing-page data for the RVA vault (public). */
export function fetchRvaOverview(previewLimit?: number) {
  const qs = previewLimit ? `?previewLimit=${encodeURIComponent(String(previewLimit))}` : '';
  return api.get<RvaOverview>(`/recruitment-vendor/overview${qs}`);
}

export function fetchRvaPlans() {
  return api.get<RvaPlan[]>('/recruitment-vendor/plans');
}

export function fetchRvaFaqs() {
  return api.get<RvaFaq[]>('/recruitment-vendor/faqs');
}

export function fetchRvaOpportunities(
  query: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {},
) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  const qs = params.toString();
  return api.get<PaginatedResult<RvaOpportunity>>(
    `/recruitment-vendor/opportunities${qs ? `?${qs}` : ''}`,
  );
}

export function fetchRvaOpportunity(id: string) {
  return api.get<RvaOpportunity>(`/recruitment-vendor/opportunities/${id}`);
}

/** The signed-in user's RVA entitlement summary (never mixed with Vault subs). */
export function fetchRvaAccess() {
  return api.get<RvaAccessInfo>('/recruitment-vendor/access/me');
}

export function stopRvaAutoPay(subscriptionId: string) {
  return api.post<{ success: boolean }>(
    `/recruitment-vendor/subscriptions/${subscriptionId}/stop-autopay`,
    {},
  );
}

export function purchaseRvaPlan(
  planId: string,
  couponCode?: string,
  recurring = false,
  currency?: string,
) {
  return api.post<RvaPurchaseResult>('/recruitment-vendor/purchase', {
    planId,
    ...(recurring ? { recurring: true } : {}),
    ...(couponCode ? { couponCode } : {}),
    ...(currency ? { currency } : {}),
  });
}

export function validateRvaCoupon(couponCode: string, planId: string, currency?: string) {
  return api.post<CouponValidationResult>('/recruitment-vendor/coupons/validate', {
    couponCode,
    planId,
    ...(currency ? { currency } : {}),
  });
}

export function fetchAvailableRvaCoupons(planId: string, currency?: string) {
  const qs = new URLSearchParams({ planId });
  if (currency) qs.set('currency', currency);
  return api.get<AvailableCouponsResult>(`/recruitment-vendor/coupons/available?${qs.toString()}`);
}

export function fetchRvaPaymentSession(paymentId: string) {
  return api.get<RvaPaymentSession>(`/recruitment-vendor/payments/${paymentId}`);
}

export function verifyRvaPayment(payload: {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
  paymentId: string;
}) {
  return api.post<RvaConfirmResult>('/recruitment-vendor/purchase/verify', payload);
}

export function verifyRvaSubscription(payload: {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
  paymentId: string;
}) {
  return api.post<{ status: 'PENDING' | 'SUCCESS' }>(
    '/recruitment-vendor/purchase/verify-subscription',
    payload,
  );
}

export function failRvaPayment(paymentId: string) {
  return api.post<{ paymentId: string; status: string }>('/recruitment-vendor/purchase/fail', {
    paymentId,
  });
}

/** Fetch published opportunity counts per vault for the Free Preview. */
export function fetchVaultOpportunityCounts(): Promise<VaultOpportunityCount[]> {
  return api.get<VaultOpportunityCount[]>('/opportunities/vault-counts');
}

export type { AiChatAction, AiChatMessage, AiChatResponse, OpportunityInsightsResponse };

/** Executive AI Chatbot endpoint powered by backend OpenAI gpt-4o-mini integration. */
export function sendAiChatMessage(
  message: string,
  history?: AiChatMessage[],
): Promise<AiChatResponse> {
  return api.post<AiChatResponse>('/ai/chat', {
    message,
    history,
  });
}

/** AI-powered profile enhancement, skills, and course suggestions for an opportunity. */
export function fetchOpportunityInsights(
  opportunityId: string,
): Promise<OpportunityInsightsResponse> {
  return api.post<OpportunityInsightsResponse>('/ai/opportunity-insights', {
    opportunityId,
  });
}

export function subscribeNewsletter(email: string): Promise<NewsletterSubscribeResponse> {
  return api.post<NewsletterSubscribeResponse>('/newsletter/subscribe', { email });
}

export function unsubscribeNewsletter(payload: {
  token?: string;
  email?: string;
}): Promise<NewsletterUnsubscribeResponse> {
  return api.post<NewsletterUnsubscribeResponse>('/newsletter/unsubscribe', payload);
}

/**
 * Fetch live activity items (subscriptions, active offers, vaults with published
 * roles, and recent opportunities) strictly from backend data with zero static fallback.
 */
export async function fetchPublicRecentActivity(): Promise<PublicActivityToastItem[]> {
  try {
    const live = await api.get<PublicActivityToastItem[]>('/subscriptions/recent-activity');
    if (Array.isArray(live)) {
      return live;
    }
  } catch {
    // If /subscriptions/recent-activity is unavailable (e.g. rolling API deploy),
    // aggregate strictly from existing live public endpoints; never synthesize static items.
  }

  try {
    const [offersRes, vaultCountsRes, oppsRes] = await Promise.all([
      fetchPublicOffers().catch(() => [] as BundleOfferRecord[]),
      fetchVaultOpportunityCounts().catch(() => [] as VaultOpportunityCount[]),
      fetchOpportunities({ limit: 4, balanced: true }).catch(() => null),
    ]);

    const offerItems: PublicActivityToastItem[] = (Array.isArray(offersRes) ? offersRes : [])
      .slice(0, 3)
      .map((o) => ({
        id: `offer-${o.id}`,
        kind: 'offer',
        title: o.title,
        location: null,
        subtitle: o.badgeText?.trim() || `${o.durationDays} days`,
        href: '/bundles',
        timestamp: null,
      }));

    const oppItems: PublicActivityToastItem[] = (oppsRes?.items ?? []).slice(0, 4).map((opp) => ({
      id: `opp-${opp.id}`,
      kind: 'opportunity',
      title: opp.title,
      location: [opp.location, opp.country].filter(Boolean).join(', ') || null,
      subtitle: opp.vaults?.[0]?.name ?? null,
      href: `/opportunities/${opp.id}`,
      timestamp: opp.publishedDate ?? opp.createdAt ?? null,
    }));

    const vaultItems: PublicActivityToastItem[] = (
      Array.isArray(vaultCountsRes) ? vaultCountsRes : []
    )
      .filter((v) => v.count > 0)
      .map((v) => ({
        id: `vault-${v.vaultId}`,
        kind: 'vault',
        title: v.vaultName,
        location: null,
        subtitle: `${v.count} live ${v.count === 1 ? 'opportunity' : 'opportunities'}`,
        href: `/vaults/${v.vaultId}`,
        timestamp: null,
      }));

    const buckets = [offerItems, oppItems, vaultItems];
    const maxLen = Math.max(...buckets.map((b) => b.length), 0);
    const merged: PublicActivityToastItem[] = [];
    for (let i = 0; i < maxLen; i += 1) {
      for (const bucket of buckets) {
        if (i < bucket.length) merged.push(bucket[i]);
      }
    }
    return merged.slice(0, 12);
  } catch {
    return [];
  }
}
