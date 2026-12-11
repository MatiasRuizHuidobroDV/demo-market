import i18next, { type i18n as I18nInstance } from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import type { Locale } from '@/data/types';
import en from './locales/en.json';
import es from './locales/es.json';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'es'];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'demo-market:locale';

/** Maps any language tag to a supported locale: `es-AR` → `es`, unknown → `en`. */
export function toLocale(tag: string | undefined | null): Locale {
  const base = tag?.split(/[-_]/)[0]?.toLowerCase();
  return SUPPORTED_LOCALES.find((l) => l === base) ?? DEFAULT_LOCALE;
}

/** Keeps `<html lang>`, `document.title` and the meta description in step with the active locale. */
export function applyDocumentLocale(i18n: I18nInstance): void {
  const locale = toLocale(i18n.resolvedLanguage ?? i18n.language);
  const t = i18n.getFixedT(locale);
  document.documentElement.lang = locale;
  document.title = t('meta.title');

  let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'description';
    document.head.appendChild(meta);
  }
  meta.content = t('meta.description');
}

/** Creates a configured i18next instance. The app uses the shared one from `./index.ts`. */
export function createI18n(): I18nInstance {
  const instance = i18next.createInstance();
  instance
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        en: { translation: en },
        es: { translation: es },
      },
      supportedLngs: [...SUPPORTED_LOCALES],
      nonExplicitSupportedLngs: false,
      load: 'languageOnly',
      fallbackLng: DEFAULT_LOCALE,
      initAsync: false,
      interpolation: { escapeValue: false },
      detection: {
        order: ['localStorage', 'navigator'],
        lookupLocalStorage: LOCALE_STORAGE_KEY,
        caches: ['localStorage'],
      },
    });

  applyDocumentLocale(instance);
  instance.on('languageChanged', () => applyDocumentLocale(instance));
  return instance;
}
