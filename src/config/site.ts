// Site-wide constants and helpers. Owned by T01; DONATION_URL is set by T08 / the owner.

/** Display name of the demo store (a 3D modelling, printing and painting shop for tabletop RPGs). */
export const SITE_NAME = 'Hoardforge';

/** Optional donation link the "Buy" flow forwards to. */
export const DONATION_URL = 'https://mpago.la/1tYRWZ8';

/** Autoplay interval for the featured carousel, in milliseconds. */
export const CAROUSEL_INTERVAL_MS = 5000;

/**
 * Resolves a path inside `public/` against the deployed base URL.
 * Pass paths without a leading slash, e.g. `assetUrl('images/x.webp')`.
 */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
