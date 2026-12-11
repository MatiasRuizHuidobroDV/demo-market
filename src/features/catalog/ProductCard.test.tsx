import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import type { Product } from '@/data/types';
import { ProductCard } from './ProductCard';

const openBuy = vi.fn();

// T08 owns useBuyDialog; mock it so the card is tested in isolation.
vi.mock('@/features/buy/useBuyDialog', () => ({
  useBuyDialog: () => ({ openBuy }),
}));

const product: Product = {
  id: 'wireless-headphones',
  name: { en: 'Wireless Headphones', es: 'Auriculares inalámbricos' },
  description: { en: 'Over-ear headphones.', es: 'Auriculares over-ear.' },
  categoryId: 'audio',
  price: 89.9,
  rating: 4.6,
  ratingCount: 312,
  inStock: true,
  featured: true,
  image: 'wireless-headphones.svg',
  imageAlt: { en: 'Black headphones', es: 'Auriculares negros' },
};

describe('ProductCard', () => {
  beforeEach(async () => {
    openBuy.mockReset();
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('renders the localized name, category and formatted price in English', () => {
    render(<ProductCard product={product} />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Wireless Headphones' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Audio')).toBeInTheDocument();
    expect(screen.getByText('$89.90')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Black headphones' })).toHaveAttribute(
      'loading',
      'lazy',
    );
  });

  it('renders the localized name and price in Spanish', async () => {
    await i18n.changeLanguage('es');
    render(<ProductCard product={product} />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Auriculares inalámbricos' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Audio')).toBeInTheDocument();
    const expectedPrice = new Intl.NumberFormat('es', {
      style: 'currency',
      currency: 'USD',
    }).format(89.9);
    // getByText collapses whitespace (incl. non-breaking spaces) in the DOM, so normalize the expectation too.
    expect(screen.getByText(expectedPrice.replace(/\s/g, ' '))).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Comprar Auriculares inalámbricos' }),
    ).toBeInTheDocument();
  });

  it('calls openBuy with the product and the trigger button when Buy is clicked', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={product} />);
    const buy = screen.getByRole('button', { name: 'Buy Wireless Headphones' });
    await user.click(buy);
    expect(openBuy).toHaveBeenCalledTimes(1);
    expect(openBuy).toHaveBeenCalledWith(product, buy);
  });

  it('disables Buy and shows "Out of stock" when the product is unavailable', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={{ ...product, inStock: false }} />);
    const article = screen.getByRole('article');
    const badges = within(article).getAllByText('Out of stock');
    expect(badges.length).toBeGreaterThan(0);

    const buy = within(article).getByRole('button', { name: 'Out of stock' });
    expect(buy).toHaveAttribute('aria-disabled', 'true');

    await user.click(buy);
    expect(openBuy).not.toHaveBeenCalled();
  });
});
