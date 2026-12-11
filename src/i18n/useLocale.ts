import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Locale, LocalizedText } from '@/data/types';
import { DEFAULT_LOCALE, toLocale } from './config';

export interface UseLocaleResult {
  locale: Locale;
  setLocale(l: Locale): void;
  formatPrice(n: number): string;
  formatNumber(n: number): string;
  localize(t: LocalizedText): string;
}

/** Active locale, language switching and locale-aware formatting. Re-renders on language change. */
export function useLocale(): UseLocaleResult {
  const { i18n } = useTranslation();
  const locale = toLocale(i18n.resolvedLanguage ?? i18n.language);

  const setLocale = useCallback(
    (l: Locale) => {
      void i18n.changeLanguage(l);
    },
    [i18n],
  );

  return useMemo(() => {
    const priceFormat = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' });
    const numberFormat = new Intl.NumberFormat(locale);
    return {
      locale,
      setLocale,
      formatPrice: (n: number) => priceFormat.format(n),
      formatNumber: (n: number) => numberFormat.format(n),
      localize: (t: LocalizedText) => t[locale] || t[DEFAULT_LOCALE],
    };
  }, [locale, setLocale]);
}
