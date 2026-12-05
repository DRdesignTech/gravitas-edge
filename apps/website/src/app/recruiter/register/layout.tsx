import { RecruiterRegistrationProvider } from '@/components/recruiter-components/register/RecruiterRegisterPage';

export default function RecruiterRegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RecruiterRegistrationProvider>{children}</RecruiterRegistrationProvider>;
}
