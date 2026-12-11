import { createContext } from 'react';
import type { Product } from '@/data/types';

export interface BuyDialogContextValue {
  /** Opens the demo buy dialog for `product`. `trigger` receives focus again on close. */
  openBuy(product: Product, trigger?: HTMLElement | null): void;
}

export const BuyDialogContext = createContext<BuyDialogContextValue | null>(null);
