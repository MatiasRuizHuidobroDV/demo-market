import catalog from './products.json';
import type { Category, Product } from './types';

// The only module that reads products.json. Components must go through these functions,
// so swapping in a real API later is a one-file change.

interface CatalogFile {
  categories: Category[];
  products: Product[];
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) {
      deepFreeze(child);
    }
  }
  return value;
}

const data = deepFreeze(catalog as CatalogFile);

/** All products in catalog order. Returns a new array; the product objects are frozen. */
export function getProducts(): Product[] {
  return [...data.products];
}

/** Products flagged `featured`, in catalog order (stable). */
export function getFeaturedProducts(): Product[] {
  return data.products.filter((product) => product.featured);
}

/** All categories. Labels are not stored here; they live in i18n under `categories.<id>`. */
export function getCategories(): Category[] {
  return data.categories.map((category) => ({ ...category }));
}
