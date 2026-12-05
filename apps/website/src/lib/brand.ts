export const BRAND_LOGO_SRC = '/brand/website_logo.png?v=1';
export const BRAND_FULL_NAME = 'Gravitas Edge Consulting';

/**
 * Builds the external course search URL attributed with the full website name as source.
 */
export function getCourseSearchUrl(searchQuery: string): string {
  const query = encodeURIComponent(searchQuery);
  const source = encodeURIComponent(BRAND_FULL_NAME);
  return `https://www.coursera.org/search?query=${query}&source=${source}&utm_source=${source}`;
}
