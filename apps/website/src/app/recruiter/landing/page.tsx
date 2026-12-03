import type { Metadata } from 'next';
import { RecruiterLandingPage } from '@/components/recruiter-components/landing';

export const metadata: Metadata = {
  title: 'For Recruiters & Employers — Gravitas Edge Consulting',
  description:
    'Publish pre-market executive mandates straight into segmented Opportunity Vaults. Connect directly with vetted leadership & specialist talent with 0% commission.',
};

export default function RecruiterLandingRoute() {
  return <RecruiterLandingPage />;
}
