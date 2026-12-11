import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { DONATION_URL } from '@/config/site';
import type { Product } from '@/data/types';
import { useLocale } from '@/i18n/useLocale';
import styles from './BuyDialog.module.css';

const TITLE_ID = 'buy-dialog-title';

export interface BuyDialogProps {
  open: boolean;
  product: Product | null;
  trigger: HTMLElement | null;
  onClose(): void;
}

/** Demo "Buy" notice: nothing is sold; the optional donate link is the only outbound action. */
export function BuyDialog({ open, product, trigger, onClose }: BuyDialogProps) {
  const { t } = useTranslation();
  const { localize } = useLocale();

  // Modal restores focus to whatever was focused when it opened. Some browsers do not focus
  // buttons on click, so return focus to the trigger explicitly once the dialog closes.
  useEffect(() => {
    if (!open) trigger?.focus();
  }, [open, trigger]);

  if (product === null) return null;

  // The donate link navigates on its own click. Close after the click finishes so the
  // link is still connected when the browser follows it.
  function handleDonateClick() {
    window.setTimeout(onClose, 0);
  }

  return (
    <Modal open={open} onClose={onClose} titleId={TITLE_ID}>
      <h2 id={TITLE_ID} className={styles.title}>
        {t('buy.dialog.title')}
      </h2>
      <p className={styles.body}>{t('buy.dialog.body', { product: localize(product.name) })}</p>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>
          {t('buy.dialog.cancel')}
        </Button>
        <Button
          variant="primary"
          href={DONATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleDonateClick}
        >
          {t('buy.dialog.donate')}
        </Button>
      </div>
    </Modal>
  );
}
