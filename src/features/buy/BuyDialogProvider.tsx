import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { Product } from '@/data/types';
import { BuyDialog } from './BuyDialog';
import { BuyDialogContext, type BuyDialogContextValue } from './BuyDialogContext';

interface BuyDialogState {
  open: boolean;
  product: Product | null;
  trigger: HTMLElement | null;
}

export interface BuyDialogProviderProps {
  children: ReactNode;
}

/** Holds the buy-dialog state and mounts the single BuyDialog instance for the app. */
export function BuyDialogProvider({ children }: BuyDialogProviderProps) {
  const [state, setState] = useState<BuyDialogState>({ open: false, product: null, trigger: null });

  const openBuy = useCallback<BuyDialogContextValue['openBuy']>((product, trigger) => {
    setState({ open: true, product, trigger: trigger ?? null });
  }, []);

  const close = useCallback(() => {
    setState((current) => ({ ...current, open: false }));
  }, []);

  const value = useMemo<BuyDialogContextValue>(() => ({ openBuy }), [openBuy]);

  return (
    <BuyDialogContext.Provider value={value}>
      {children}
      <BuyDialog
        open={state.open}
        product={state.product}
        trigger={state.trigger}
        onClose={close}
      />
    </BuyDialogContext.Provider>
  );
}
