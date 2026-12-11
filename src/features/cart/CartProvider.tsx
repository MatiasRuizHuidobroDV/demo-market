import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { Product } from '@/data/types';
import { CartDialog } from './CartDialog';
import { CartContext, type CartContextValue, type CartStep } from './CartContext';
import {
  addItem as addCartItem,
  countItems,
  removeItem as removeCartItem,
  setQuantity as setCartQuantity,
  totalPrice,
  type CartItem,
} from './cartState';

export interface CartProviderProps {
  children: ReactNode;
}

/** Holds the cart contents and the cart dialog state, and mounts the single CartDialog. */
export function CartProvider({ children }: CartProviderProps) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<CartStep>('cart');

  const addItem = useCallback((product: Product) => {
    setItems((current) => addCartItem(current, product));
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) => setCartQuantity(current, productId, quantity));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => removeCartItem(current, productId));
  }, []);

  const openCart = useCallback(() => {
    setStep('cart');
    setIsOpen(true);
  }, []);

  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: countItems(items),
      total: totalPrice(items),
      isOpen,
      step,
      addItem,
      setQuantity,
      removeItem,
      openCart,
      closeCart,
      setStep,
    }),
    [items, isOpen, step, addItem, setQuantity, removeItem, openCart, closeCart],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDialog />
    </CartContext.Provider>
  );
}
