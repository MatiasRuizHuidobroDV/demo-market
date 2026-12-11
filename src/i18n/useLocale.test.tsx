import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { useLocale } from './useLocale';

describe('useLocale', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('formats USD prices in English', () => {
    const { result } = renderHook(() => useLocale());
    expect(result.current.formatPrice(89.9)).toBe('$89.90');
  });

  it('formats USD prices in Spanish', async () => {
    await i18n.changeLanguage('es');
    const { result } = renderHook(() => useLocale());
    expect(result.current.formatPrice(89.9)).toContain('89,90');
  });

  it('localize picks the active locale', async () => {
    const text = { en: 'Headphones', es: 'Auriculares' };
    await i18n.changeLanguage('es');
    const { result } = renderHook(() => useLocale());
    expect(result.current.localize(text)).toBe('Auriculares');
  });

  it('localize falls back to en when the active locale text is empty', async () => {
    await i18n.changeLanguage('es');
    const { result } = renderHook(() => useLocale());
    expect(result.current.localize({ en: 'Headphones', es: '' })).toBe('Headphones');
  });

  it('setLocale changes the locale and re-renders consumers', () => {
    const { result } = renderHook(() => useLocale());
    expect(result.current.locale).toBe('en');
    act(() => {
      result.current.setLocale('es');
    });
    expect(result.current.locale).toBe('es');
    expect(result.current.formatNumber(1234.5)).toBe('1234,5');
  });
});
