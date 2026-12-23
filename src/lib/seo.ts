// Helpers for search-engine metadata: page descriptions and schema.org structured data (JSON-LD).
import { SITE } from '@/site';

export const SITE_URL = 'https://www.adams-lab.ca';

/** Shorten text to a search-snippet length (~160 chars), cutting at a word boundary. */
export function clip(text: string, max = 160): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s—-]+$/, '') + '…';
}

/** Make a URL absolute against the site (leaves full URLs, e.g. Sanity CDN images, alone). */
export const abs = (path: string) => new URL(path, SITE_URL).href;

/** Serialize JSON-LD safely for a <script> tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

/** The lab as a schema.org organization; referenced by @id from other pages. */
export const ORG_ID = `${SITE_URL}/#organization`;
export function organization() {
  return {
    '@type': 'ResearchOrganization',
    '@id': ORG_ID,
    name: SITE.name,
    alternateName: SITE.fullName || undefined,
    description: SITE.description || undefined,
    url: `${SITE_URL}/`,
    logo: abs('/images/site/logo.png'),
    image: abs('/images/site/hero.jpg'),
    email: SITE.email || undefined,
    address: SITE.address ? postalAddress(SITE.address, SITE.building) : undefined,
    parentOrganization: SITE.university
      ? { '@type': 'CollegeOrUniversity', name: SITE.university }
      : undefined,
  };
}

/** Split "9211 116 St NW, Edmonton, AB T6G 1H9" into schema.org address parts (falls back to one line). */
function postalAddress(address: string, building?: string) {
  const m = address.match(/^(.*),\s*([^,]+),\s*([A-Z]{2})\s+([A-Z]\d[A-Z]\s?\d[A-Z]\d)$/);
  const street = (s: string) => [building, s].filter(Boolean).join(', ');
  return m
    ? { '@type': 'PostalAddress', streetAddress: street(m[1]), addressLocality: m[2], addressRegion: m[3], postalCode: m[4], addressCountry: 'CA' }
    : { '@type': 'PostalAddress', streetAddress: street(address), addressCountry: 'CA' };
}

export function website() {
  return { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE.name, url: `${SITE_URL}/`, publisher: { '@id': ORG_ID } };
}

/** Breadcrumb trail: [['Team', '/team/'], ['Jane Doe', '/team/jane-doe/']] (Home is added). */
export function breadcrumbs(trail: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', '/'] as [string, string], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: abs(path),
    })),
  };
}
