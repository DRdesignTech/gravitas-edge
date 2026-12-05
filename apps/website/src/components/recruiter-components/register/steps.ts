export type RecruiterStepNumber = 1 | 2 | 3 | 4;

export type RecruiterStepSlug =
  | 'basic-details'
  | 'company-details'
  | 'verify-otp'
  | 'under-review';

export const RECRUITER_STEP_TO_SLUG: Record<RecruiterStepNumber, RecruiterStepSlug> = {
  1: 'basic-details',
  2: 'company-details',
  3: 'verify-otp',
  4: 'under-review',
};

export const RECRUITER_SLUG_TO_STEP: Record<string, RecruiterStepNumber> = {
  'basic-details': 1,
  'company-details': 2,
  'verify-otp': 3,
  'under-review': 4,
};

export function recruiterRegisterPath(step: RecruiterStepNumber): string {
  return `/recruiter/register/${RECRUITER_STEP_TO_SLUG[step]}`;
}
