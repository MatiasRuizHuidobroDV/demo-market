import type { Locale, LocalizedText, Product } from '@/data/types';

export type CatalogSort = 'featured' | 'priceAsc' | 'priceDesc' | 'rating' | 'name';

export interface CatalogFilters {
  query: string;
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly: boolean;
  sort: CatalogSort;
}

export const CATALOG_SORTS: readonly CatalogSort[] = [
  'featured',
  'priceAsc',
  'priceDesc',
  'rating',
  'name',
];

export const DEFAULT_FILTERS: CatalogFilters = {
  query: '',
  categories: [],
  inStockOnly: false,
  sort: 'featured',
};

/** Lowercases, strips diacritics and trims, so "camara" matches "Cámara". */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .toLowerCase()
    .trim();
}

/** Text in the active locale, falling back to English like `useLocale().localize`. */
function pick(text: LocalizedText, locale: Locale): string {
  return text[locale] || text.en;
}

/**
 * Filters and sorts products. Returns a new array; the input is not mutated.
 * Search tokens are ANDed: every whitespace-separated token must appear somewhere in the
 * product's localized name, description or category label.
 */
export function filterProducts(
  products: Product[],
  f: CatalogFilters,
  locale: Locale,
  categoryLabel: (id: string) => string,
): Product[] {
  const tokens = normalize(f.query).split(/\s+/).filter(Boolean);
  const categories = new Set(f.categories);

  const matches = products.filter((product) => {
    if (categories.size > 0 && !categories.has(product.categoryId)) return false;
    if (f.minPrice !== undefined && product.price < f.minPrice) return false;
    if (f.maxPrice !== undefined && product.price > f.maxPrice) return false;
    if (f.minRating !== undefined && product.rating < f.minRating) return false;
    if (f.inStockOnly && !product.inStock) return false;

    if (tokens.length > 0) {
      const haystack = normalize(
        [
          pick(product.name, locale),
          pick(product.description, locale),
          categoryLabel(product.categoryId),
        ].join(' '),
      );
      if (!tokens.every((token) => haystack.includes(token))) return false;
    }
    return true;
  });

  return sortProducts(matches, f.sort, locale);
}

/** Sorts a copy of `products`. Ties keep catalog order (the sort is stable). */
export function sortProducts(products: Product[], sort: CatalogSort, locale: Locale): Product[] {
  const copy = [...products];
  switch (sort) {
    case 'featured':
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured));
    case 'priceAsc':
      return copy.sort((a, b) => a.price - b.price);
    case 'priceDesc':
      return copy.sort((a, b) => b.price - a.price);
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating);
    case 'name':
      return copy.sort((a, b) =>
        pick(a.name, locale).localeCompare(pick(b.name, locale), locale, { sensitivity: 'base' }),
      );
  }
}
