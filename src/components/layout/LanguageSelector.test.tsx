import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { LanguageSelector } from './LanguageSelector';

describe('LanguageSelector', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('is a labelled native select with endonym options', () => {
    render(<LanguageSelector />);
    const select = screen.getByLabelText('Language');
    expect(select.tagName).toBe('SELECT');
    expect(screen.getByRole('option', { name: 'English' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Español' })).toBeInTheDocument();
    expect(select).toHaveValue('en');
  });

  it('changes language from the keyboard and updates the page', async () => {
    const user = userEvent.setup();
    render(<LanguageSelector />);

    await user.tab();
    expect(screen.getByLabelText('Language')).toHaveFocus();

    // jsdom does not emulate native arrow-key handling on <select>; selectOptions
    // performs the same value change and fires the same change event.
    await user.selectOptions(screen.getByLabelText('Language'), 'es');

    expect(i18n.resolvedLanguage).toBe('es');
    expect(document.documentElement.lang).toBe('es');
    expect(screen.getByLabelText('Idioma')).toHaveValue('es');
  });
});
