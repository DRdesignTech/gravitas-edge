/**
 * Smoothly scroll the page to a section anchor so it starts flush
 * right below the sticky header with no extra gap above the target.
 */
export function scrollToAnchor(id: string) {
  if (typeof window === 'undefined') return;
  const el = document.getElementById(id);
  if (!el) return;

  const header = document.querySelector('header');
  const headerHeight = header ? Math.ceil(header.getBoundingClientRect().height) : 68;
  const targetTop = el.getBoundingClientRect().top + window.scrollY - headerHeight;

  window.scrollTo({
    top: Math.max(0, targetTop),
    behavior: 'smooth',
  });
}

export function scrollToHash(hash?: string) {
  if (!hash) return;
  const id = hash.replace(/^#/, '');
  if (id) scrollToAnchor(id);
}
