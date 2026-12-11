import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Providers } from '@/app/providers';
import { App } from '@/app/App';

// jsdom has no matchMedia. Desktop (>= 900px) renders the filter sidebar; otherwise the drawer.
function stubViewport(desktop: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: desktop && query.includes('min-width: 900px'),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function renderApp() {
  return render(
    <Providers>
      <App />
    </Providers>,
  );
}

function catalog() {
  return screen.getByRole('region', { name: /armoury|armería/i });
}

function resultCount() {
  return within(catalog()).getByText(/\d+ (products?|productos?)$/i);
}

describe('integration: catalog flow', () => {
  beforeEach(async () => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    await i18n.changeLanguage('en');
    stubViewport(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('search → filter shows the matching product with Add to cart and no Buy button (EN)', async () => {
    const user = userEvent.setup();
    renderApp();

    // Search (debounced into the committed filter).
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'Ember Drake');
    await waitFor(() => expect(resultCount()).toHaveTextContent('1 product'));
    expect(
      within(catalog()).getByRole('heading', { level: 3, name: 'Ember Drake, Huge Miniature' }),
    ).toBeInTheDocument();

    // Clear the search, then filter to wearables from the sidebar.
    await user.click(within(catalog()).getByRole('button', { name: 'Clear' }));
    // The search clears after its debounce, so wait for the committed query to be empty.
    await waitFor(() =>
      expect(within(catalog()).getByRole('searchbox', { name: 'Search products' })).toHaveValue(''),
    );
    await user.click(screen.getByRole('checkbox', { name: /Terrain/ }));
    await waitFor(() =>
      expect(
        within(catalog()).getByRole('heading', { level: 3, name: "Wizard's Tower Scenery" }),
      ).toBeInTheDocument(),
    );
    expect(
      within(catalog()).queryByRole('heading', { name: 'Ember Drake, Huge Miniature' }),
    ).toBeNull();

    // Catalog cards offer Add to cart only; the Buy dialog is opened from the featured carousel.
    expect(within(catalog()).queryByRole('button', { name: /^Buy / })).toBeNull();
    expect(
      within(catalog()).getByRole('button', { name: "Add Wizard's Tower Scenery to cart" }),
    ).toBeInTheDocument();
  });

  it('runs the same search flow in Spanish without a catalog Buy button', async () => {
    const user = userEvent.setup();
    await i18n.changeLanguage('es');
    renderApp();

    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar productos' }),
      'Horda de esqueletos',
    );
    await waitFor(() => expect(resultCount()).toHaveTextContent('1 producto'));

    expect(within(catalog()).queryByRole('button', { name: /^Comprar / })).toBeNull();
    expect(
      within(catalog()).getByRole('button', {
        name: 'Añadir Horda de esqueletos (pack de 20) al carrito',
      }),
    ).toBeInTheDocument();
  });

  it('shows the empty state and restores the full catalog from its reset button', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'zzzz-no-match');
    await waitFor(() =>
      expect(
        within(catalog()).getByText('No products match your search and filters.'),
      ).toBeInTheDocument(),
    );
    expect(resultCount()).toHaveTextContent('0 products');

    await user.click(within(catalog()).getByRole('button', { name: 'Clear filters' }));
    await waitFor(() =>
      expect(
        within(catalog()).queryByText('No products match your search and filters.'),
      ).toBeNull(),
    );
    expect(within(catalog()).getByRole('searchbox', { name: 'Search products' })).toHaveValue('');
  });

  it('out-of-stock products show a badge and no buy controls', () => {
    renderApp();

    // Two products are out of stock in the seed data; they get a badge but no Buy or Add to cart button.
    expect(within(catalog()).getAllByText('Out of stock').length).toBeGreaterThan(0);
    expect(within(catalog()).queryByRole('button', { name: /^Buy / })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('integration: mobile drawer filters', () => {
  beforeEach(async () => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    await i18n.changeLanguage('en');
    stubViewport(false);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('applies filters through the drawer and updates the button count', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(within(catalog()).getByRole('button', { name: 'Filters (0)' }));
    const drawer = screen.getByRole('dialog', { name: 'Filters' });
    await user.click(within(drawer).getByRole('checkbox', { name: /Miniatures/ }));
    await user.click(within(drawer).getByRole('button', { name: /Show \d+ products/ }));

    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Filters' })).toBeNull());
    expect(within(catalog()).getByRole('button', { name: 'Filters (1)' })).toBeInTheDocument();
  });
});
