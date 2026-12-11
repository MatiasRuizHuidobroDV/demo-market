import type { Product } from '@/data/types';

/** Upper bound for a single line, so a stray keypress cannot create an absurd order. */
export const MAX_QUANTITY = 99;

export interface CartItem {
  product: Product;
  quantity: number;
}

/** Adds one unit of `product`. Out-of-stock products are refused. */
export function addItem(items: CartItem[], product: Product): CartItem[] {
  if (!product.inStock) return items;
  const existing = items.find((item) => item.product.id === product.id);
  if (!existing) return [...items, { product, quantity: 1 }];
  return setQuantity(items, product.id, existing.quantity + 1);
}

/** Sets the quantity of a line. A quantity below 1 removes the line. */
export function setQuantity(items: CartItem[], productId: string, quantity: number): CartItem[] {
  if (quantity < 1) return removeItem(items, productId);
  const clamped = Math.min(Math.floor(quantity), MAX_QUANTITY);
  return items.map((item) =>
    item.product.id === productId ? { ...item, quantity: clamped } : item,
  );
}

export function removeItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

/** Total number of units in the cart. */
export function countItems(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Cart total in USD major units. Sums whole cents so floating-point error cannot leak in. */
export function totalPrice(items: CartItem[]): number {
  const cents = items.reduce(
    (sum, item) => sum + Math.round(item.product.price * 100) * item.quantity,
    0,
  );
  return cents / 100;
}
