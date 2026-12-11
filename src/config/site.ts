// Site-wide constants and helpers. Owned by T01; DONATION_URL is set by T08 / the owner.

/** Display name of the demo store. */
export const SITE_NAME = 'Demo Market';

/**
 * Placeholder donation link. Replace it with the owner's real link; do not invent one.
 * Kept as a named constant so the dev-time check below can detect it.
 */
const PLACEHOLDER_DONATION_URL = 'https://example.com/donate';

/** Optional donation link the "Buy" flow forwards to. */
export const DONATION_URL = PLACEHOLDER_DONATION_URL;

if (import.meta.env.DEV && DONATION_URL === PLACEHOLDER_DONATION_URL) {
  console.warn('[config] DONATION_URL is still the placeholder in src/config/site.ts.');
}

/** Autoplay interval for the featured carousel, in milliseconds. */
export const CAROUSEL_INTERVAL_MS = 5000;

/**
 * Resolves a path inside `public/` against the deployed base URL.
 * Pass paths without a leading slash, e.g. `assetUrl('images/x.webp')`.
 */
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
