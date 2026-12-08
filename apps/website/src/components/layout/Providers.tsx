'use client';

import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/lib/auth';
import { GuestResumeProvider } from '@/lib/guest-resume';
import { ToastProvider } from '@/components/ui';
import { ThemeProvider } from '@/components/theme/ThemeProvider';
import { CurrencyProvider } from '@/components/currency/CurrencyProvider';
import Header from './Header';
import Footer from './Footer';
import NavigationTracker from './NavigationTracker';
import CookieConsent from './CookieConsent';
import RecruiterHeader from '../recruiter-components/layout/Header';
import RecruiterFooter from '../recruiter-components/layout/Footer';

export default function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard =
    pathname?.startsWith('/dashboard') || pathname?.startsWith('/recruiter/dashboard');
  const isRecruiter = pathname?.startsWith('/recruiter');

  return (
    <ThemeProvider>
      <AuthProvider>
        <GuestResumeProvider>
          <ToastProvider>
            <CurrencyProvider>
              <div className="flex min-h-screen flex-col overflow-x-clip bg-surface-muted text-content">
                {!isDashboard && (isRecruiter ? <RecruiterHeader /> : <Header />)}
                <main className="flex-1">
                  <NavigationTracker />
                  {children}
                </main>
                {!isDashboard && (isRecruiter ? <RecruiterFooter /> : <Footer />)}
                <CookieConsent />
              </div>
            </CurrencyProvider>
          </ToastProvider>
        </GuestResumeProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
