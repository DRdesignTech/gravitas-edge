'use client';

import { useEffect, useState } from 'react';

/**
 * Lightweight client navigation helpers used to keep browser history accurate:
 *
 * - NavigationTracker records visited internal routes in sessionStorage so every
 *   Back affordance returns directly to the exact previous page the visitor
 *   navigated from instead of opening a hardcoded route.
 * - On Back/Forward pops (popstate), the recorded stack unwinds cleanly.
 */

const STACK_KEY = 'ge-nav-stack';
const MAX_STACK = 30;

function readStack(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(STACK_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function writeStack(stack: string[]) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-MAX_STACK)));
  } catch {
    // Storage unavailable (private mode, blocked cookies) — degrade gracefully.
  }
}

function normalizePathname(route: string): string {
  const qIdx = route.indexOf('?');
  return qIdx >= 0 ? route.slice(0, qIdx) : route;
}

/**
 * Record a pushed (forward) internal route. Deduplicates identical consecutive
 * routes so query updates on the same listing don't overwrite the true origin.
 */
export function recordInternalRoute(fullRoute: string) {
  if (typeof window === 'undefined' || !fullRoute) return;
  const stack = readStack();
  const top = stack[stack.length - 1];
  if (top === fullRoute) return;
  writeStack([...stack, fullRoute]);
}

/**
 * Pop back to the matching route on browser Back/Forward so forward clicks
 * after returning keep the history trail clean.
 */
export function syncPopInternalRoute(fullRoute: string) {
  if (typeof window === 'undefined' || !fullRoute) return;
  const stack = readStack();
  const targetPath = normalizePathname(fullRoute);
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i] === fullRoute || normalizePathname(stack[i]) === targetPath) {
      writeStack(stack.slice(0, i + 1));
      return;
    }
  }
  writeStack([...stack, fullRoute]);
}

/**
 * Path (without query params) of the most recent distinct internal page
 * visited before the current pathname.
 */
export function previousInternalRoute(): string | null {
  if (typeof window === 'undefined') return null;
  const stack = readStack();
  if (stack.length === 0) return null;
  const currentPath = window.location.pathname;
  for (let i = stack.length - 1; i >= 0; i--) {
    const candidatePath = normalizePathname(stack[i]);
    if (candidatePath !== currentPath) return stack[i];
  }
  return null;
}

/**
 * True when the visitor has a real previous internal page in browser history
 * (either tracked in sessionStorage or via same-origin referrer + history).
 */
export function canGoBackInApp(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.history.length <= 1) return false;
  if (previousInternalRoute()) return true;
  if (document.referrer) {
    try {
      const ref = new URL(document.referrer);
      if (ref.origin === window.location.origin && ref.pathname !== window.location.pathname) {
        return true;
      }
    } catch {
      // Ignore invalid referrer strings.
    }
  }
  return false;
}

/**
 * Navigate back to the exact previous page in history if the user arrived from
 * an internal page, otherwise navigate to `fallbackHref`.
 */
export function goBackInApp(
  router: { back: () => void; push: (href: string) => void },
  fallbackHref: string,
) {
  if (canGoBackInApp()) {
    router.back();
    return;
  }
  router.push(fallbackHref);
}

/**
 * Hydration-safe hook that resolves to true after mount when the visitor
 * arrived from a real previous internal page in this tab.
 */
export function useCanGoBack(): boolean {
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    setCanGoBack(canGoBackInApp());
  }, []);
  return canGoBack;
}
