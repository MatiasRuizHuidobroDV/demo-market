import { beforeEach, describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import en from './locales/en.json';
import es from './locales/es.json';
import { LOCALE_STORAGE_KEY, toLocale } from './config';

type Dict = { [key: string]: unknown };

function flattenKeys(obj: Dict, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return value && typeof value === 'object' ? flattenKeys(value as Dict, path) : [path];
  });
}

describe('locale files', () => {
  it('have identical key sets in en and es', () => {
    expect(flattenKeys(es).sort()).toEqual(flattenKeys(en).sort());
  });

  it('contain the required buy dialog and header copy', () => {
    const required = [
      'header.demoBanner',
      'buy.dialog.title',
      'buy.dialog.body',
      'buy.dialog.cancel',
      'buy.dialog.donate',
    ];
    for (const key of required) {
      expect(flattenKeys(en)).toContain(key);
      expect(flattenKeys(es)).toContain(key);
    }
  });
});

describe('toLocale', () => {
  it('reduces regional tags to the base language', () => {
    expect(toLocale('es-AR')).toBe('es');
    expect(toLocale('en_US')).toBe('en');
  });

  it('falls back to en for unsupported or missing tags', () => {
    expect(toLocale('fr-FR')).toBe('en');
    expect(toLocale(undefined)).toBe('en');
  });
});

describe('i18n runtime (shared instance)', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('switches language and updates <html lang>, title and meta description', async () => {
    await i18n.changeLanguage('es');
    expect(document.documentElement.lang).toBe('es');
    expect(document.title).toBe(es.meta.title);
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      es.meta.description,
    );
  });

  it('persists the chosen locale to localStorage', async () => {
    await i18n.changeLanguage('es');
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('es');
  });

  it('translates keys after a language change', async () => {
    await i18n.changeLanguage('es');
    expect(i18n.t('common.close')).toBe('Cerrar');
  });
});
