'use client';

import { useCallback } from 'react';
import { RecruiterHero } from './RecruiterHero';
import { RecruiterOffers } from './RecruiterOffers';
import { RecruiterWorkflow } from './RecruiterWorkflow';
import { RecruiterNoSubscription } from './RecruiterNoSubscription';
import { RecruiterCountries } from './RecruiterCountries';
import { RecruiterFaqs } from './RecruiterFaqs';

export function RecruiterLandingPage() {
  const scrollToSection = useCallback((sectionId: string) => {
    if (typeof document === 'undefined') return;
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#051021]">
      <RecruiterHero
        onStartPosting={() => scrollToSection('recruiter-workflow')}
        onExploreCountries={() => scrollToSection('recruiter-countries')}
      />
      <RecruiterOffers />
      <RecruiterWorkflow onPostNow={() => scrollToSection('recruiter-faqs')} />
      <RecruiterNoSubscription onGetStarted={() => scrollToSection('recruiter-faqs')} />
      <RecruiterCountries />
      <RecruiterFaqs />
    </div>
  );
}
