import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Locale } from '@/data/types';
import { SUPPORTED_LOCALES } from '@/i18n/config';
import { Icon } from '@/components/ui/Icon';
import { useLocale } from '@/i18n/useLocale';
import styles from './LanguageSelector.module.css';

export function LanguageSelector() {
  const { t } = useTranslation();
  const { locale, setLocale } = useLocale();
  const selectId = useId();

  return (
    <div className={styles.wrapper}>
      <label htmlFor={selectId} className={styles.label}>
        <Icon name="globe" className={styles.icon} />
        <span className={styles.visuallyHidden}>{t('languageSelector.label')}</span>
      </label>
      <select
        id={selectId}
        className={styles.select}
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
      >
        {SUPPORTED_LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {t(`languageSelector.options.${l}`)}
          </option>
        ))}
      </select>
    </div>
  );
}
