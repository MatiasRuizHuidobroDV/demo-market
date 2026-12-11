import { createI18n } from './config';

// Side-effect init: importing this module configures i18next for the whole app.
export const i18n = createI18n();

export { DEFAULT_LOCALE, LOCALE_STORAGE_KEY, SUPPORTED_LOCALES, toLocale } from './config';
export default i18n;
