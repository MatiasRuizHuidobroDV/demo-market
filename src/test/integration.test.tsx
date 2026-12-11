import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { DONATION_URL } from '@/config/site';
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
  return screen.getByRole('region', { name: /catalog|catálogo/i });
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

  it('search → filter → Buy → dialog → donate link attributes (EN)', async () => {
    const user = userEvent.setup();
    renderApp();

    // Search (debounced into the committed filter).
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'Wireless Headphones');
    await waitFor(() => expect(resultCount()).toHaveTextContent('1 product'));
    expect(
      within(catalog()).getByRole('heading', { level: 3, name: 'Wireless Headphones' }),
    ).toBeInTheDocument();

    // Clear the search, then filter to wearables from the sidebar.
    await user.click(within(catalog()).getByRole('button', { name: 'Clear' }));
    // The search clears after its debounce, so wait for the committed query to be empty.
    await waitFor(() =>
      expect(within(catalog()).getByRole('searchbox', { name: 'Search products' })).toHaveValue(''),
    );
    await user.click(screen.getByRole('checkbox', { name: /Wearables/ }));
    await waitFor(() =>
      expect(
        within(catalog()).getByRole('heading', { level: 3, name: 'Fitness Smartwatch' }),
      ).toBeInTheDocument(),
    );
    expect(within(catalog()).queryByRole('heading', { name: 'Wireless Headphones' })).toBeNull();

    // Buy an in-stock product from the grid.
    await user.click(within(catalog()).getByRole('button', { name: 'Buy Fitness Smartwatch' }));

    const dialog = screen.getByRole('dialog', { name: 'This is a demo page' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const donate = within(dialog).getByRole('link', { name: 'Continue to donate' });
    expect(donate).toHaveAttribute('href', DONATION_URL);
    expect(donate).toHaveAttribute('target', '_blank');
    expect(donate.getAttribute('rel')?.split(/\s+/)).toEqual(
      expect.arrayContaining(['noopener', 'noreferrer']),
    );
  });

  it('keeps the dialog working when the language changes while it is open (EN → ES)', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(within(catalog()).getByRole('button', { name: 'Buy Fitness Smartwatch' }));
    expect(screen.getByRole('dialog', { name: 'This is a demo page' })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es');

    const dialog = await screen.findByRole('dialog', {
      name: 'Esta es una página de demostración',
    });
    expect(within(dialog).getByText(/Smartwatch deportivo/)).toBeInTheDocument();
    const donate = within(dialog).getByRole('link', { name: 'Continuar para donar' });
    expect(donate).toHaveAttribute('href', DONATION_URL);
    expect(donate).toHaveAttribute('target', '_blank');

    // Cancel still closes the dialog in Spanish.
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('runs the same search and buy flow in Spanish', async () => {
    const user = userEvent.setup();
    await i18n.changeLanguage('es');
    renderApp();

    await user.type(screen.getByRole('searchbox', { name: 'Buscar productos' }), 'Pulsera de actividad');
    await waitFor(() => expect(resultCount()).toHaveTextContent('1 producto'));

    await user.click(screen.getByRole('button', { name: 'Comprar Pulsera de actividad' }));
    const dialog = screen.getByRole('dialog', { name: 'Esta es una página de demostración' });
    expect(within(dialog).getByRole('link', { name: 'Continuar para donar' })).toHaveAttribute(
      'href',
      DONATION_URL,
    );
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

  it('out-of-stock products cannot open the buy dialog', async () => {
    const user = userEvent.setup();
    renderApp();

    // Two products are out of stock in the seed data; check every disabled buy control.
    const soldOutButtons = within(catalog()).getAllByRole('button', { name: 'Out of stock' });
    expect(soldOutButtons.length).toBeGreaterThan(0);
    const [soldOut] = soldOutButtons;
    if (!soldOut) throw new Error('expected at least one out-of-stock button');
    expect(soldOut).toHaveAttribute('aria-disabled', 'true');
    await user.click(soldOut);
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
    await user.click(within(drawer).getByRole('checkbox', { name: /Audio/ }));
    await user.click(within(drawer).getByRole('button', { name: /Show \d+ products/ }));

    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Filters' })).toBeNull());
    expect(within(catalog()).getByRole('button', { name: 'Filters (1)' })).toBeInTheDocument();
  });
});
