import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Providers } from '@/app/providers';
import { Header } from './Header';

describe('Header', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the brand link, cart button, language selector and demo banner', () => {
    render(
      <Providers>
        <Header />
      </Providers>,
    );
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Hoardforge' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cart/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Language' })).toBeInTheDocument();
    expect(screen.getByText('Demo forge — no orders are actually fulfilled.')).toBeInTheDocument();
  });
});
