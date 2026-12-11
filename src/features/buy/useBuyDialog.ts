import { useContext } from 'react';
import { BuyDialogContext, type BuyDialogContextValue } from './BuyDialogContext';

/** Access to the demo buy dialog. Must be used inside `<BuyDialogProvider>`. */
export function useBuyDialog(): BuyDialogContextValue {
  const context = useContext(BuyDialogContext);
  if (context === null) {
    throw new Error('useBuyDialog must be used inside <BuyDialogProvider>.');
  }
  return context;
}
