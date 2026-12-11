import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createI18n, LOCALE_STORAGE_KEY } from './config';

// Each test builds a fresh i18next instance so detection runs from scratch.
function setBrowserLanguages(langs: string[]) {
  Object.defineProperty(navigator, 'languages', { configurable: true, get: () => langs });
  Object.defineProperty(navigator, 'language', { configurable: true, get: () => langs[0] ?? 'en' });
}

describe('language detection', () => {
  const originalLanguages = navigator.languages;
  const originalLanguage = navigator.language;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'languages', { configurable: true, get: () => originalLanguages });
    Object.defineProperty(navigator, 'language', { configurable: true, get: () => originalLanguage });
  });

  it('uses the base language for a regional browser tag (es-AR → es)', () => {
    setBrowserLanguages(['es-AR']);
    const i18n = createI18n();
    expect(i18n.resolvedLanguage).toBe('es');
    expect(document.documentElement.lang).toBe('es');
  });

  it('falls back to en for an unsupported browser language', () => {
    setBrowserLanguages(['fr-FR']);
    const i18n = createI18n();
    expect(i18n.resolvedLanguage).toBe('en');
  });

  it('prefers the saved locale over the browser language', () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'en');
    setBrowserLanguages(['es-AR']);
    const i18n = createI18n();
    expect(i18n.resolvedLanguage).toBe('en');
  });
});
