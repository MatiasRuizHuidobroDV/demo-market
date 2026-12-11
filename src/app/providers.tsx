import type { ReactNode } from 'react';
// Side-effect import: initialises i18next before any component renders.
import '@/i18n';
import { BuyDialogProvider } from '@/features/buy/BuyDialogProvider';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return <BuyDialogProvider>{children}</BuyDialogProvider>;
}
