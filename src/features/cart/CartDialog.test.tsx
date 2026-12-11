import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { DONATION_URL } from '@/config/site';
import { Providers } from '@/app/providers';
import { Header } from '@/components/layout/Header';
import { ProductCard } from '@/features/catalog/ProductCard';
import type { Product } from '@/data/types';

const headphones: Product = {
  id: 'headphones',
  name: { en: 'Wireless Headphones', es: 'Auriculares inalámbricos' },
  description: { en: 'Over-ear.', es: 'Over-ear.' },
  categoryId: 'audio',
  price: 89.9,
  rating: 4.6,
  ratingCount: 312,
  inStock: true,
  featured: true,
  image: 'wireless-headphones.svg',
  imageAlt: { en: 'Black headphones', es: 'Auriculares negros' },
};

const lamp: Product = {
  ...headphones,
  id: 'desk-lamp',
  name: { en: 'Desk Lamp', es: 'Lámpara de escritorio' },
  price: 24.5,
};

const soldOut: Product = {
  ...headphones,
  id: 'sold-out',
  name: { en: 'Sold Out Item', es: 'Agotado' },
  inStock: false,
};

function renderStore() {
  return render(
    <Providers>
      <Header />
      <ProductCard product={headphones} />
      <ProductCard product={lamp} />
      <ProductCard product={soldOut} />
    </Providers>,
  );
}

function cartDialog() {
  return screen.getByRole('dialog');
}

function addToCart(name: string) {
  return userEvent.click(screen.getByRole('button', { name: `Add ${name} to cart` }));
}

/** Checks the cart's total row. Line prices repeat the same text, so the row is matched by label. */
function expectTotal(dialog: HTMLElement, text: string) {
  expect(within(dialog).getByText('Total').nextElementSibling).toHaveTextContent(text);
}

describe('cart: add, change, remove and checkout', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows no add-to-cart button for out-of-stock products', () => {
    renderStore();
    expect(screen.queryByRole('button', { name: /add sold out item to cart/i })).toBeNull();
  });

  it('adds items, updates quantities, removes lines and totals correctly', async () => {
    const user = userEvent.setup();
    renderStore();

    await addToCart('Wireless Headphones');
    await addToCart('Wireless Headphones');
    await addToCart('Desk Lamp');

    const cartButton = screen.getByRole('button', { name: /^cart/i });
    expect(cartButton).toHaveTextContent('3');

    await user.click(cartButton);
    const dialog = cartDialog();
    expect(within(dialog).getByRole('heading', { name: 'Your cart' })).toBeInTheDocument();
    // 2 × 89.90 + 1 × 24.50 = 204.30
    expectTotal(dialog, '$204.30');

    await user.click(
      within(dialog).getByRole('button', { name: 'Add one more Wireless Headphones' }),
    );
    expectTotal(dialog, '$294.20');

    // Quantity 3 -> 1; the line stays. 89.90 + 24.50 = 114.40.
    await user.click(
      within(dialog).getByRole('button', { name: 'Remove one Wireless Headphones' }),
    );
    await user.click(
      within(dialog).getByRole('button', { name: 'Remove one Wireless Headphones' }),
    );
    expectTotal(dialog, '$114.40');
    expect(within(dialog).getByText('Wireless Headphones')).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole('button', { name: 'Remove Wireless Headphones from cart' }),
    );
    expectTotal(dialog, '$24.50');
    expect(within(dialog).queryByText('Wireless Headphones')).toBeNull();

    await user.click(within(dialog).getByRole('button', { name: 'Remove Desk Lamp from cart' }));
    expect(within(dialog).getByText('Your cart is empty.')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Checkout' })).toBeDisabled();
  });

  it('goes to checkout and forwards to the donation link', async () => {
    const user = userEvent.setup();
    renderStore();

    await addToCart('Desk Lamp');
    await user.click(screen.getByRole('button', { name: /^cart/i }));
    await user.click(within(cartDialog()).getByRole('button', { name: 'Checkout' }));

    const dialog = cartDialog();
    expect(within(dialog).getByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
    expect(within(dialog).getByText('1 × Desk Lamp')).toBeInTheDocument();

    const donate = within(dialog).getByRole('link', { name: 'Continue to donate' });
    expect(donate).toHaveAttribute('href', DONATION_URL);
    expect(donate).toHaveAttribute('target', '_blank');
    expect(donate.getAttribute('rel')).toContain('noopener');

    await user.click(within(dialog).getByRole('button', { name: 'Back to cart' }));
    expect(within(cartDialog()).getByRole('heading', { name: 'Your cart' })).toBeInTheDocument();
  });

  it('keeps the cart when the dialog is closed and reopened', async () => {
    const user = userEvent.setup();
    renderStore();

    await addToCart('Desk Lamp');
    await user.click(screen.getByRole('button', { name: /^cart/i }));
    await user.click(within(cartDialog()).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByRole('button', { name: /^cart/i }));
    expectTotal(cartDialog(), '$24.50');
  });
});
