import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import type { Product } from '@/data/types';
import { ProductCard } from './ProductCard';

const addItem = vi.fn();
const setQuantity = vi.fn();

vi.mock('@/features/cart/useCart', () => ({
  useCart: () => ({ addItem, items: [], setQuantity }),
}));

const product: Product = {
  id: 'wireless-headphones',
  name: { en: 'Wireless Headphones', es: 'Auriculares inalámbricos' },
  description: { en: 'Over-ear headphones.', es: 'Auriculares over-ear.' },
  categoryId: 'minis',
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
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('renders the localized name, category and formatted price in English', () => {
    render(<ProductCard product={product} />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Wireless Headphones' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Miniatures')).toBeInTheDocument();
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
    expect(screen.getByText('Miniaturas')).toBeInTheDocument();
    const expectedPrice = new Intl.NumberFormat('es', {
      style: 'currency',
      currency: 'USD',
    }).format(89.9);
    // getByText collapses whitespace (incl. non-breaking spaces) in the DOM, so normalize the expectation too.
    expect(screen.getByText(expectedPrice.replace(/\s/g, ' '))).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Añadir Auriculares inalámbricos al carrito' }),
    ).toBeInTheDocument();
  });

  it('does not render a Buy button', () => {
    render(<ProductCard product={product} />);
    expect(
      screen.queryByRole('button', { name: /Buy Wireless Headphones/ }),
    ).not.toBeInTheDocument();
  });

  it('shows "Out of stock" without any Buy button when the product is unavailable', () => {
    render(<ProductCard product={{ ...product, inStock: false }} />);
    const article = screen.getByRole('article');
    expect(within(article).getAllByText('Out of stock').length).toBeGreaterThan(0);
    expect(
      within(article).queryByRole('button', { name: /Buy|Out of stock/ }),
    ).not.toBeInTheDocument();
  });
});
