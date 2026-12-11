import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getCategories, getFeaturedProducts, getProducts } from './productRepository';
import type { Locale } from './types';

// Vitest runs from the project root, so resolve the image folder from there.
const IMAGE_DIR = join(process.cwd(), 'public', 'images', 'products');
const LOCALES: Locale[] = ['en', 'es'];

describe('productRepository', () => {
  const products = getProducts();
  const categories = getCategories();

  it('exposes 24 products in 5 categories', () => {
    expect(products).toHaveLength(24);
    expect(categories.map((c) => c.id)).toEqual(['minis', 'terrain', 'dice', 'gear', 'painting']);
  });

  it('has unique product ids', () => {
    const ids = products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('references only existing categories', () => {
    const categoryIds = new Set(categories.map((c) => c.id));
    for (const product of products) {
      expect(categoryIds.has(product.categoryId), product.id).toBe(true);
    }
  });

  it('has non-empty text in every locale', () => {
    for (const product of products) {
      for (const locale of LOCALES) {
        expect(product.name[locale].trim(), `${product.id} name.${locale}`).not.toBe('');
        expect(product.description[locale].trim(), `${product.id} description.${locale}`).not.toBe(
          '',
        );
        expect(product.imageAlt[locale].trim(), `${product.id} imageAlt.${locale}`).not.toBe('');
      }
    }
  });

  it('keeps ratings within 0–5', () => {
    for (const product of products) {
      expect(product.rating, product.id).toBeGreaterThanOrEqual(0);
      expect(product.rating, product.id).toBeLessThanOrEqual(5);
    }
  });

  it('has exactly 6 featured products', () => {
    expect(getFeaturedProducts()).toHaveLength(6);
    expect(products.filter((p) => p.featured)).toHaveLength(6);
  });

  it('has at least 3 out-of-stock products', () => {
    expect(products.filter((p) => !p.inStock).length).toBeGreaterThanOrEqual(3);
  });

  it('has a price spread suitable for filtering (≈ 9 – 399)', () => {
    const prices = products.map((p) => p.price);
    expect(Math.min(...prices)).toBeLessThanOrEqual(10);
    expect(Math.max(...prices)).toBeGreaterThanOrEqual(350);
  });

  it('points every product at an existing image file under 10 KB', () => {
    for (const product of products) {
      const file = join(IMAGE_DIR, product.image);
      expect(existsSync(file), product.image).toBe(true);
      expect(statSync(file).size, product.image).toBeLessThan(10 * 1024);
    }
  });

  it('returns a copy and frozen product data, so callers cannot mutate the catalog', () => {
    const first = getProducts();
    first.pop();
    expect(getProducts()).toHaveLength(24);
    expect(Object.isFrozen(getProducts()[0])).toBe(true);
    expect(Object.isFrozen(getProducts()[0]?.name)).toBe(true);
  });
});
