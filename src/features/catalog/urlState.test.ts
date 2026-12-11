import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS, type CatalogFilters } from './filtering';
import { parseFilters, serializeFilters } from './urlState';

const ids = ['audio', 'photo', 'home'];

describe('parseFilters', () => {
  it('returns defaults for an empty query string', () => {
    expect(parseFilters('')).toEqual(DEFAULT_FILTERS);
    expect(parseFilters('?')).toEqual(DEFAULT_FILTERS);
  });

  it('reads every parameter', () => {
    expect(
      parseFilters('?q=camara&cat=audio,photo&min=10&max=100&rating=4&stock=1&sort=rating', ids),
    ).toEqual({
      query: 'camara',
      categories: ['audio', 'photo'],
      minPrice: 10,
      maxPrice: 100,
      minRating: 4,
      inStockOnly: true,
      sort: 'rating',
    });
  });

  it('ignores unknown category ids', () => {
    expect(parseFilters('?cat=audio,nope', ids).categories).toEqual(['audio']);
  });

  it('ignores non-numeric and negative prices and ratings', () => {
    const f = parseFilters('?min=abc&max=-5&rating=NaN', ids);
    expect(f.minPrice).toBeUndefined();
    expect(f.maxPrice).toBeUndefined();
    expect(f.minRating).toBeUndefined();
  });

  it('caps the rating at 5', () => {
    expect(parseFilters('?rating=9', ids).minRating).toBe(5);
  });

  it('swaps an inverted price range', () => {
    const f = parseFilters('?min=100&max=10', ids);
    expect(f.minPrice).toBe(10);
    expect(f.maxPrice).toBe(100);
  });

  it('falls back to the default sort for unknown values', () => {
    expect(parseFilters('?sort=bogus').sort).toBe('featured');
  });

  it('only treats stock=1 as in-stock', () => {
    expect(parseFilters('?stock=0').inStockOnly).toBe(false);
    expect(parseFilters('?stock=1').inStockOnly).toBe(true);
  });

  it('trims and caps the search text', () => {
    expect(parseFilters(`?q=${'x'.repeat(300)}`).query).toHaveLength(100);
    expect(parseFilters('?q=%20%20hi%20').query).toBe('hi');
  });
});

describe('serializeFilters', () => {
  it('omits defaults', () => {
    expect(serializeFilters(DEFAULT_FILTERS)).toBe('');
  });

  it('round-trips valid filters', () => {
    const filters: CatalogFilters = {
      query: 'cámara',
      categories: ['audio', 'photo'],
      minPrice: 10,
      maxPrice: 250.5,
      minRating: 4.5,
      inStockOnly: true,
      sort: 'priceDesc',
    };
    expect(parseFilters(`?${serializeFilters(filters)}`, ids)).toEqual(filters);
  });

  it('produces the documented deep-link shape', () => {
    const qs = serializeFilters({
      ...DEFAULT_FILTERS,
      categories: ['audio'],
      maxPrice: 100,
      sort: 'priceAsc',
    });
    expect(qs).toBe('cat=audio&max=100&sort=priceAsc');
  });
});
