import { createContext } from 'react';
import type { Product } from '@/data/types';
import type { CartItem } from './cartState';

/** Which view the cart panel shows. */
export type CartStep = 'cart' | 'checkout';

export interface CartContextValue {
  items: CartItem[];
  /** Total units across all lines. */
  count: number;
  /** Cart total in USD. */
  total: number;
  isOpen: boolean;
  step: CartStep;
  /** Adds one unit and opens the cart panel, so the change is visible. */
  addItem(product: Product): void;
  setQuantity(productId: string, quantity: number): void;
  removeItem(productId: string): void;
  /** Opens the cart panel on the cart step. */
  openCart(): void;
  closeCart(): void;
  setStep(step: CartStep): void;
}

export const CartContext = createContext<CartContextValue | null>(null);
