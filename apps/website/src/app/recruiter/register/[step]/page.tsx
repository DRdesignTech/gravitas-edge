import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RecruiterRegisterPage } from '@/components/recruiter-components/register/RecruiterRegisterPage';
import { RECRUITER_SLUG_TO_STEP } from '@/components/recruiter-components/register/steps';

export const metadata: Metadata = {
  title: 'Recruiter Registration — Gravitas Edge Consulting',
  description:
    'Register your company or recruitment consultancy to publish pre-market mandates directly into Gravitas Edge Opportunity Vaults.',
};

export default async function RecruiterRegisterStepRoute({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step: slug } = await params;
  const resolvedStep = RECRUITER_SLUG_TO_STEP[slug];
  if (!resolvedStep) {
    notFound();
  }

  return <RecruiterRegisterPage step={resolvedStep} />;
}
