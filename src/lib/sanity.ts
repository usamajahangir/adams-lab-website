/**
 * Content comes from Sanity (edited at https://adams-lab.sanity.studio).
 * The dataset is public and read-only here, so the build needs no token.
 * Publishing in the Studio triggers a rebuild through GitHub Actions.
 */
import { createClient } from '@sanity/client';
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';

export const SANITY = { projectId: '8fl7rmhw', dataset: 'production', apiVersion: '2026-12-22' } as const;

export const sanity = createClient({ ...SANITY, useCdn: false, perspective: 'published' });

const builder = createImageUrlBuilder(sanity);

/** Image URL sized for display. Square crops respect the hotspot set in the Studio. */
export function img(source: SanityImageSource | null | undefined, w: number, h?: number): string | undefined {
  if (!source || !(source as { asset?: unknown }).asset) return undefined;
  let b = builder.image(source).width(w).auto('format').quality(82);
  if (h) b = b.height(h).fit('crop');
  else b = b.fit('max');
  return b.url();
}

/** `''`/`null` → undefined, so optional schema fields behave as "not set". */
export const opt = <T>(v: T | null | undefined | ''): T | undefined => (v === '' || v == null ? undefined : v);
