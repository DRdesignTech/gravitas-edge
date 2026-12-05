import { Suspense } from 'react';
import { RecruiterDashboardProvider } from '@/components/recruiter-components/dashboard/recruiter-dashboard-context';
import { RecruiterDashboardShell } from '@/components/recruiter-components/dashboard/RecruiterDashboardShell';

export default function RecruiterDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RecruiterDashboardProvider>
      <Suspense fallback={<div className="min-h-screen bg-[#F5F7FA] dark:bg-[#051021]" />}>
        <RecruiterDashboardShell>{children}</RecruiterDashboardShell>
      </Suspense>
    </RecruiterDashboardProvider>
  );
}
