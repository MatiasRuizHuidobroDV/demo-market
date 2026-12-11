import { CATALOG_SORTS, DEFAULT_FILTERS, type CatalogFilters, type CatalogSort } from './filtering';

// Query parameters (FR-4): ?q=&cat=&min=&max=&rating=&stock=&sort=
const MAX_QUERY_LENGTH = 100;
const MAX_RATING = 5;

function parseNonNegative(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

/**
 * Reads filters from a query string (with or without the leading "?").
 * Invalid values are ignored, so a bad link falls back to the defaults for that field.
 * `categoryIds`, when given, drops unknown category ids.
 */
export function parseFilters(search: string, categoryIds?: readonly string[]): CatalogFilters {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  const query = (params.get('q') ?? '').trim().slice(0, MAX_QUERY_LENGTH);

  const requested = (params.get('cat') ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  const known = categoryIds ? new Set(categoryIds) : undefined;
  const categories = [...new Set(requested)].filter((id) => !known || known.has(id));

  let minPrice = parseNonNegative(params.get('min'));
  let maxPrice = parseNonNegative(params.get('max'));
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const ratingRaw = parseNonNegative(params.get('rating'));
  const minRating = ratingRaw === undefined ? undefined : Math.min(ratingRaw, MAX_RATING);

  const sortRaw = params.get('sort');
  const sort = CATALOG_SORTS.find((s): s is CatalogSort => s === sortRaw) ?? DEFAULT_FILTERS.sort;

  return {
    query,
    categories,
    ...(minPrice !== undefined ? { minPrice } : {}),
    ...(maxPrice !== undefined ? { maxPrice } : {}),
    ...(minRating !== undefined ? { minRating } : {}),
    inStockOnly: params.get('stock') === '1',
    sort,
  };
}

/**
 * Builds the query string (without "?") for the non-default filters.
 * Round-trips with `parseFilters` for valid input.
 */
export function serializeFilters(f: CatalogFilters): string {
  const params = new URLSearchParams();
  if (f.query.trim() !== '') params.set('q', f.query.trim());
  if (f.categories.length > 0) params.set('cat', f.categories.join(','));
  if (f.minPrice !== undefined) params.set('min', String(f.minPrice));
  if (f.maxPrice !== undefined) params.set('max', String(f.maxPrice));
  if (f.minRating !== undefined) params.set('rating', String(f.minRating));
  if (f.inStockOnly) params.set('stock', '1');
  if (f.sort !== DEFAULT_FILTERS.sort) params.set('sort', f.sort);
  return params.toString();
}
