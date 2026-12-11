import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
  onReset(): void;
}

/** Shown when no products match the current search and filters. */
export function EmptyState({ onReset }: EmptyStateProps) {
  const { t } = useTranslation();
  return (
    <div className={styles.empty}>
      <p className={styles.message}>{t('catalog.empty.message')}</p>
      <Button variant="secondary" onClick={onReset}>
        {t('catalog.empty.reset')}
      </Button>
    </div>
  );
}
