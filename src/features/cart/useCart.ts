import { useContext } from 'react';
import { CartContext, type CartContextValue } from './CartContext';

/** Access to the shopping cart. Must be used inside `<CartProvider>`. */
export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (context === null) {
    throw new Error('useCart must be used inside <CartProvider>.');
  }
  return context;
}
