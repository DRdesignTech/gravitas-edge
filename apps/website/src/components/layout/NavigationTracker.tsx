'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { recordInternalRoute, syncPopInternalRoute } from '@/lib/navigation';

/**
 * Keeps a sessionStorage trail of visited internal routes (including initial
 * landing route and query strings). Popstate (Back/Forward) unwinds the trail
 * cleanly so every Back button returns directly to the visitor's prior page.
 */
export default function NavigationTracker() {
  const pathname = usePathname();
  const isPop = useRef(false);

  useEffect(() => {
    const onPop = () => {
      isPop.current = true;
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const fullRoute = `${pathname}${search}`;
    if (isPop.current) {
      isPop.current = false;
      syncPopInternalRoute(fullRoute);
      return;
    }
    recordInternalRoute(fullRoute);
  }, [pathname]);

  return null;
}
