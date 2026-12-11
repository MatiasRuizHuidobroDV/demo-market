import type { ReactNode } from 'react';
// Side-effect import: initialises i18next before any component renders.
import '@/i18n';
import { BuyDialogProvider } from '@/features/buy/BuyDialogProvider';
import { CartProvider } from '@/features/cart/CartProvider';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <CartProvider>
      <BuyDialogProvider>{children}</BuyDialogProvider>
    </CartProvider>
  );
}
