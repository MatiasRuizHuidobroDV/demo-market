import { describe, expect, it } from 'vitest';
import type { Product } from '@/data/types';
import {
  MAX_QUANTITY,
  addItem,
  countItems,
  removeItem,
  setQuantity,
  totalPrice,
  type CartItem,
} from './cartState';

function product(overrides: Partial<Product> & { id: string; price: number }): Product {
  return {
    name: { en: overrides.id, es: overrides.id },
    description: { en: '', es: '' },
    categoryId: 'audio',
    rating: 4,
    ratingCount: 1,
    inStock: true,
    featured: false,
    image: 'x.svg',
    imageAlt: { en: '', es: '' },
    ...overrides,
  };
}

const headphones = product({ id: 'headphones', price: 89.9 });
const lamp = product({ id: 'lamp', price: 24.5 });
const soldOut = product({ id: 'sold-out', price: 10, inStock: false });

describe('addItem', () => {
  it('adds a new line with quantity 1', () => {
    expect(addItem([], headphones)).toEqual([{ product: headphones, quantity: 1 }]);
  });

  it('increments an existing line instead of adding a duplicate', () => {
    const once = addItem([], headphones);
    const twice = addItem(once, headphones);
    expect(twice).toHaveLength(1);
    expect(twice[0]?.quantity).toBe(2);
  });

  it('refuses out-of-stock products', () => {
    const items = [{ product: lamp, quantity: 1 }];
    expect(addItem(items, soldOut)).toBe(items);
  });
});

describe('setQuantity', () => {
  const items: CartItem[] = [
    { product: headphones, quantity: 2 },
    { product: lamp, quantity: 1 },
  ];

  it('sets the quantity of one line only', () => {
    const next = setQuantity(items, 'headphones', 5);
    expect(next[0]?.quantity).toBe(5);
    expect(next[1]?.quantity).toBe(1);
  });

  it('removes the line when the quantity drops below 1', () => {
    expect(setQuantity(items, 'lamp', 0).map((i) => i.product.id)).toEqual(['headphones']);
  });

  it('caps the quantity at MAX_QUANTITY and truncates fractions', () => {
    expect(setQuantity(items, 'lamp', 1000)[1]?.quantity).toBe(MAX_QUANTITY);
    expect(setQuantity(items, 'lamp', 2.7)[1]?.quantity).toBe(2);
  });
});

describe('removeItem', () => {
  it('drops the matching line', () => {
    const items = [
      { product: headphones, quantity: 1 },
      { product: lamp, quantity: 3 },
    ];
    expect(removeItem(items, 'headphones')).toEqual([{ product: lamp, quantity: 3 }]);
  });
});

describe('countItems and totalPrice', () => {
  it('counts units across lines', () => {
    expect(
      countItems([
        { product: headphones, quantity: 2 },
        { product: lamp, quantity: 3 },
      ]),
    ).toBe(5);
    expect(countItems([])).toBe(0);
  });

  it('sums prices in whole cents without floating-point drift', () => {
    // 0.1 + 0.2 is 0.30000000000000004 in floating point; the total must be exactly 0.3.
    const tenCents = product({ id: 'a', price: 0.1 });
    const twentyCents = product({ id: 'b', price: 0.2 });
    expect(
      totalPrice([
        { product: tenCents, quantity: 1 },
        { product: twentyCents, quantity: 1 },
      ]),
    ).toBe(0.3);
  });

  it('multiplies by quantity', () => {
    expect(totalPrice([{ product: headphones, quantity: 2 }])).toBe(179.8);
    expect(totalPrice([])).toBe(0);
  });
});
