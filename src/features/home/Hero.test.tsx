import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Hero } from './Hero';

describe('Hero', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('renders the tagline as the h1 with a CTA to the catalog', () => {
    render(<Hero />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Shop the demo store' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse the catalog' })).toHaveAttribute(
      'href',
      '#catalog',
    );
  });

  it('localizes the copy to Spanish', async () => {
    await i18n.changeLanguage('es');
    render(<Hero />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Compra en la tienda demo' }),
    ).toBeInTheDocument();
  });
});
