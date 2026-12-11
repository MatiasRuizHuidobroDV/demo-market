import { describe, expect, it } from 'vitest';
import type { Product } from '@/data/types';
import {
  DEFAULT_FILTERS,
  filterProducts,
  normalize,
  sortProducts,
  type CatalogFilters,
} from './filtering';

function product(overrides: Partial<Product> & Pick<Product, 'id'>): Product {
  return {
    name: { en: 'Item', es: 'Artículo' },
    description: { en: 'A thing.', es: 'Una cosa.' },
    categoryId: 'audio',
    price: 10,
    rating: 4,
    ratingCount: 1,
    inStock: true,
    featured: false,
    image: 'x.svg',
    imageAlt: { en: 'x', es: 'x' },
    ...overrides,
  };
}

const catalog: Product[] = [
  product({
    id: 'a',
    name: { en: 'Wireless Headphones', es: 'Auriculares inalámbricos' },
    categoryId: 'audio',
    price: 90,
    rating: 4.6,
    featured: true,
  }),
  product({
    id: 'b',
    name: { en: 'Bluetooth Speaker', es: 'Altavoz Bluetooth' },
    categoryId: 'audio',
    price: 50,
    rating: 4.4,
  }),
  product({
    id: 'c',
    name: { en: 'Mirrorless Camera', es: 'Cámara sin espejo' },
    categoryId: 'photo',
    price: 800,
    rating: 4.9,
    featured: true,
  }),
  product({
    id: 'd',
    name: { en: 'Ring Light', es: 'Aro de luz' },
    categoryId: 'photo',
    price: 25,
    rating: 3.8,
    inStock: false,
  }),
  product({
    id: 'e',
    name: { en: 'Desk Lamp', es: 'Lámpara de escritorio' },
    categoryId: 'home',
    price: 35,
    rating: 4.1,
    description: { en: 'Warm light.', es: 'Luz cálida.' },
  }),
];

const labels: Record<string, string> = {
  audio: 'Audio',
  photo: 'Photo',
  home: 'Home',
};
const categoryLabel = (id: string) => labels[id] ?? id;

function run(overrides: Partial<CatalogFilters>, locale: 'en' | 'es' = 'en') {
  return filterProducts(catalog, { ...DEFAULT_FILTERS, ...overrides }, locale, categoryLabel).map(
    (p) => p.id,
  );
}

describe('normalize', () => {
  it('lowercases, strips diacritics and trims', () => {
    expect(normalize('  Cámara  ')).toBe('camara');
    expect(normalize('Lámpara')).toBe(normalize('LAMPARA'));
  });
});

describe('filterProducts: search', () => {
  it('matches accent-insensitively in the Spanish name', () => {
    expect(run({ query: 'camara' }, 'es')).toEqual(['c']);
    expect(run({ query: 'cámara' }, 'es')).toEqual(['c']);
  });

  it('matches the localized description', () => {
    expect(run({ query: 'cálida' }, 'es')).toEqual(['e']);
    expect(run({ query: 'warm' }, 'en')).toEqual(['e']);
  });

  it('matches the category label', () => {
    expect(run({ query: 'photo' }).sort()).toEqual(['c', 'd']);
  });

  it('ANDs whitespace-separated tokens', () => {
    expect(run({ query: 'bluetooth speaker' })).toEqual(['b']);
    expect(run({ query: 'bluetooth camera' })).toEqual([]);
  });

  it('is case-insensitive', () => {
    expect(run({ query: 'RING' })).toEqual(['d']);
  });
});

describe('filterProducts: filters', () => {
  it('filters by category (multi-select)', () => {
    expect(run({ categories: ['audio', 'home'] }).sort()).toEqual(['a', 'b', 'e']);
  });

  it('filters by an inclusive price range', () => {
    expect(run({ minPrice: 35, maxPrice: 90 }).sort()).toEqual(['a', 'b', 'e']);
  });

  it('filters by minimum rating', () => {
    expect(run({ minRating: 4.4 }).sort()).toEqual(['a', 'b', 'c']);
  });

  it('filters to in-stock products only', () => {
    expect(run({ inStockOnly: true })).not.toContain('d');
  });

  it('combines search with filters (AND)', () => {
    expect(run({ query: 'light', categories: ['photo'] })).toEqual(['d']);
    expect(run({ query: 'light', categories: ['audio'] })).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const copy = [...catalog];
    filterProducts(catalog, { ...DEFAULT_FILTERS, sort: 'priceDesc' }, 'en', categoryLabel);
    expect(catalog).toEqual(copy);
  });
});

describe('sortProducts', () => {
  it('puts featured first, keeping catalog order within each group', () => {
    expect(run({ sort: 'featured' })).toEqual(['a', 'c', 'b', 'd', 'e']);
  });

  it('sorts by price ascending and descending', () => {
    expect(run({ sort: 'priceAsc' })).toEqual(['d', 'e', 'b', 'a', 'c']);
    expect(run({ sort: 'priceDesc' })).toEqual(['c', 'a', 'b', 'e', 'd']);
  });

  it('sorts by rating, highest first', () => {
    expect(run({ sort: 'rating' })).toEqual(['c', 'a', 'b', 'e', 'd']);
  });

  it('sorts by localized name A–Z, ignoring accents and case', () => {
    // en: Bluetooth, Desk, Mirrorless, Ring, Wireless
    expect(run({ sort: 'name' }, 'en')).toEqual(['b', 'e', 'c', 'd', 'a']);
    // es: Altavoz, Aro, Auriculares, Cámara, Lámpara (accents ignored, so Aro < Auriculares)
    expect(sortProducts(catalog, 'name', 'es').map((p) => p.id)).toEqual(['b', 'd', 'a', 'c', 'e']);
  });
});
