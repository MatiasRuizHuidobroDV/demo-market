import { render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { DONATION_URL } from '@/config/site';
import type { Product } from '@/data/types';
import { BuyDialogProvider } from './BuyDialogProvider';
import { useBuyDialog } from './useBuyDialog';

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

function BuyButton() {
  const { openBuy } = useBuyDialog();
  return (
    <button type="button" onClick={(event) => openBuy(product, event.currentTarget)}>
      Open buy
    </button>
  );
}

function renderDialog() {
  return render(
    <BuyDialogProvider>
      <BuyButton />
    </BuyDialogProvider>,
  );
}

describe('useBuyDialog', () => {
  it('throws a clear error outside BuyDialogProvider', () => {
    expect(() => renderHook(() => useBuyDialog())).toThrow(/inside <BuyDialogProvider>/);
  });
});

describe('BuyDialog', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('is closed until a product is bought', () => {
    renderDialog();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the product name and demo copy in English', async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole('button', { name: 'Open buy' }));

    const dialog = screen.getByRole('dialog', { name: 'This is a demo page' });
    expect(dialog).toHaveTextContent('You won\'t actually receive "Wireless Headphones"');
    expect(dialog).toHaveTextContent('you can optionally donate');
  });

  it('shows the product name in Spanish', async () => {
    await i18n.changeLanguage('es');
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole('button', { name: 'Open buy' }));

    const dialog = screen.getByRole('dialog', { name: 'Esta es una página de demostración' });
    expect(dialog).toHaveTextContent('En realidad no recibirás "Auriculares inalámbricos"');
  });

  it('gives the donate link the configured href, new tab and safe rel', async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole('button', { name: 'Open buy' }));

    const donate = screen.getByRole('link', { name: 'Continue to donate' });
    expect(donate).toHaveAttribute('href', DONATION_URL);
    expect(donate).toHaveAttribute('target', '_blank');
    expect(donate).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('Cancel closes the dialog and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    renderDialog();
    const trigger = screen.getByRole('button', { name: 'Open buy' });
    await user.click(trigger);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('Escape closes the dialog and returns focus to the trigger', async () => {
    const user = userEvent.setup();
    renderDialog();
    const trigger = screen.getByRole('button', { name: 'Open buy' });
    await user.click(trigger);

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes after the donate link is clicked', async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole('button', { name: 'Open buy' }));

    await user.click(screen.getByRole('link', { name: 'Continue to donate' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('does not navigate when Buy is clicked', async () => {
    const user = userEvent.setup();
    renderDialog();
    await user.click(screen.getByRole('button', { name: 'Open buy' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryAllByRole('link', { name: 'Continue to donate' })).toHaveLength(1);
  });
});
