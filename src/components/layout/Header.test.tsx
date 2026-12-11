import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Header } from './Header';

describe('Header', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the brand link, language selector and demo banner', () => {
    render(<Header />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Demo Market' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByText('Demo site — nothing here is for sale.')).toBeInTheDocument();
  });
});
