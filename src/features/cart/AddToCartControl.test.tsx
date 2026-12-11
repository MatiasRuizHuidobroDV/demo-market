import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Providers } from '@/app/providers';
import { Header } from '@/components/layout/Header';
import type { Product } from '@/data/types';
import { AddToCartControl } from './AddToCartControl';

const lamp: Product = {
  id: 'desk-lamp',
  name: { en: 'Desk Lamp', es: 'Lámpara de escritorio' },
  description: { en: 'Warm light.', es: 'Luz cálida.' },
  categoryId: 'home',
  price: 24.5,
  rating: 4.2,
  ratingCount: 10,
  inStock: true,
  featured: false,
  image: 'desk-lamp.svg',
  imageAlt: { en: 'Desk lamp', es: 'Lámpara' },
};

function renderControl() {
  return render(
    <Providers>
      <Header />
      <AddToCartControl product={lamp} name="Desk Lamp" />
    </Providers>,
  );
}

function stepper() {
  return screen.findByRole('group', { name: 'Quantity of Desk Lamp' });
}

function quantityInput() {
  return screen.getByRole('spinbutton', { name: 'Quantity of Desk Lamp' });
}

function cartCount() {
  return screen.getByRole('button', { name: /^cart/i });
}

describe('AddToCartControl', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('turns Add to cart into a stepper showing 1 after the click', async () => {
    const user = userEvent.setup();
    renderControl();

    await user.click(screen.getByRole('button', { name: 'Add Desk Lamp to cart' }));
    await stepper();
    expect(quantityInput()).toHaveValue(1);
    expect(screen.queryByRole('button', { name: 'Add Desk Lamp to cart' })).toBeNull();
    expect(cartCount()).toHaveTextContent('1');
  });

  it('increases and decreases the quantity with + and −', async () => {
    const user = userEvent.setup();
    renderControl();
    await user.click(screen.getByRole('button', { name: 'Add Desk Lamp to cart' }));
    await stepper();

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Desk Lamp' }));
    expect(quantityInput()).toHaveValue(2);
    expect(cartCount()).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Desk Lamp' }));
    expect(quantityInput()).toHaveValue(1);
  });

  it('removes the line and shows Add to cart again when − is pressed at 1', async () => {
    const user = userEvent.setup();
    renderControl();
    await user.click(screen.getByRole('button', { name: 'Add Desk Lamp to cart' }));
    await stepper();

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Desk Lamp' }));
    expect(
      await screen.findByRole('button', { name: 'Add Desk Lamp to cart' }),
    ).toBeInTheDocument();
    expect(cartCount()).toHaveTextContent('0');
  });

  it('updates the cart when a quantity is typed in', async () => {
    const user = userEvent.setup();
    renderControl();
    await user.click(screen.getByRole('button', { name: 'Add Desk Lamp to cart' }));
    await stepper();

    await user.clear(quantityInput());
    await user.type(quantityInput(), '5');
    expect(quantityInput()).toHaveValue(5);
    expect(cartCount()).toHaveTextContent('5');
  });

  it('reverts an empty field to the cart quantity when it loses focus', async () => {
    const user = userEvent.setup();
    renderControl();
    await user.click(screen.getByRole('button', { name: 'Add Desk Lamp to cart' }));
    await stepper();

    await user.clear(quantityInput());
    await user.tab();
    await waitFor(() => expect(quantityInput()).toHaveValue(1));
    expect(cartCount()).toHaveTextContent('1');
  });

  it('removes the line when 0 is typed and the field is left', async () => {
    const user = userEvent.setup();
    renderControl();
    await user.click(screen.getByRole('button', { name: 'Add Desk Lamp to cart' }));
    await stepper();

    await user.clear(quantityInput());
    await user.type(quantityInput(), '0');
    await user.tab();
    expect(
      await screen.findByRole('button', { name: 'Add Desk Lamp to cart' }),
    ).toBeInTheDocument();
  });
});
