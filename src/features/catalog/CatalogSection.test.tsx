import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Providers } from '@/app/providers';
import { getProducts } from '@/data/productRepository';
import { DEFAULT_FILTERS, filterProducts, type CatalogFilters } from './filtering';
import { CatalogSection } from './CatalogSection';

const products = getProducts();
const total = products.length;
const labelOf = (id: string) => id;

type MatchMedia = typeof window.matchMedia;
let originalMatchMedia: MatchMedia | undefined;

/** Simulates a desktop (>= 900px) or mobile viewport for `(min-width: 900px)`. */
function stubViewport(desktop: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: desktop && query.includes('min-width: 900px'),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as MatchMedia;
}

function renderSection() {
  return render(
    <Providers>
      <CatalogSection />
    </Providers>,
  );
}

/** Expected result count for filters, computed with the pure function. */
function expectedCount(filters: Partial<CatalogFilters>, locale: 'en' | 'es' = 'en') {
  return filterProducts(products, { ...DEFAULT_FILTERS, ...filters }, locale, labelOf).length;
}

function countText(n: number) {
  return n === 1 ? '1 product' : `${n} products`;
}

function cardCount() {
  return screen.queryAllByRole('article').length;
}

describe('CatalogSection', () => {
  beforeEach(async () => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    await i18n.changeLanguage('en');
    originalMatchMedia = window.matchMedia;
    stubViewport(true);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia as MatchMedia;
    window.history.replaceState(null, '', '/');
  });

  it('is the labelled catalog region and shows every product by default', () => {
    renderSection();
    expect(screen.getByRole('region', { name: 'The Armoury' })).toHaveAttribute('id', 'catalog');
    expect(screen.getByText(countText(total))).toBeInTheDocument();
    expect(cardCount()).toBe(total);
  });

  it('narrows the grid after the search is debounced and mirrors it into the URL', async () => {
    const user = userEvent.setup();
    renderSection();
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'dragon');

    const expected = expectedCount({ query: 'dragon' });
    await waitFor(() => expect(cardCount()).toBe(expected));
    expect(window.location.search).toContain('q=dragon');
  });

  it('matches accented Spanish names when searching without accents', async () => {
    await i18n.changeLanguage('es');
    const user = userEvent.setup();
    renderSection();
    await user.type(screen.getByRole('searchbox', { name: 'Buscar productos' }), 'picaro');

    const expected = expectedCount({ query: 'picaro' }, 'es');
    expect(expected).toBeGreaterThan(0);
    await waitFor(() => expect(cardCount()).toBe(expected));
    expect(
      screen.getByRole('heading', { level: 3, name: 'Pícaro encapuchado, 28 mm' }),
    ).toBeInTheDocument();
  });

  it('Escape clears the search text', async () => {
    const user = userEvent.setup();
    renderSection();
    const search = screen.getByRole('searchbox', { name: 'Search products' });
    await user.type(search, 'abc');
    await user.keyboard('{Escape}');
    expect(search).toHaveValue('');
  });

  it('reset all restores every product', async () => {
    const user = userEvent.setup();
    renderSection();
    await user.click(screen.getByRole('checkbox', { name: /^Miniatures/ }));
    await waitFor(() => expect(cardCount()).toBe(expectedCount({ categories: ['minis'] })));

    await user.click(screen.getByRole('button', { name: 'Reset all' }));
    await waitFor(() => expect(cardCount()).toBe(total));
    expect(screen.getByRole('checkbox', { name: /^Miniatures/ })).not.toBeChecked();
  });

  it('reproduces a deep-linked filtered view', () => {
    window.history.replaceState(null, '', '/?cat=minis&max=100&sort=priceAsc');
    renderSection();

    expect(screen.getByLabelText('Sort by')).toHaveValue('priceAsc');
    expect(screen.getByRole('checkbox', { name: /^Miniatures/ })).toBeChecked();
    expect(screen.getByLabelText('Max price')).toHaveValue(100);
    expect(cardCount()).toBe(
      expectedCount({ categories: ['minis'], maxPrice: 100, sort: 'priceAsc' }),
    );
  });

  it('ignores invalid URL parameters and uses the defaults', () => {
    window.history.replaceState(null, '', '/?cat=bogus&sort=nope&min=abc');
    renderSection();
    expect(screen.getByLabelText('Sort by')).toHaveValue('featured');
    expect(cardCount()).toBe(total);
  });

  it('shows the empty state with a working clear action', async () => {
    const user = userEvent.setup();
    renderSection();
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'zzqqxx');

    await waitFor(() =>
      expect(screen.getByText('No products match your search and filters.')).toBeInTheDocument(),
    );
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(cardCount()).toBe(total));
  });

  it('uses the sidebar on desktop and not the drawer button', () => {
    renderSection();
    const sidebar = screen.getByRole('complementary', { name: 'Filters' });
    expect(within(sidebar).getByRole('checkbox', { name: /^Miniatures/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Filters \(/ })).not.toBeInTheDocument();
  });

  describe('on mobile', () => {
    beforeEach(() => {
      stubViewport(false);
    });

    it('opens the filter drawer, reflects the count on apply, and closes on Escape', async () => {
      const user = userEvent.setup();
      renderSection();
      await user.click(screen.getByRole('button', { name: 'Filters (0)' }));

      const drawer = screen.getByRole('dialog', { name: 'Filters' });
      expect(drawer).toBeInTheDocument();
      expect(
        within(drawer).getByRole('button', { name: `Show ${total} products` }),
      ).toBeInTheDocument();

      await user.click(within(drawer).getByRole('checkbox', { name: /^Miniatures/ }));
      const minisCount = expectedCount({ categories: ['minis'] });
      expect(
        within(drawer).getByRole('button', {
          name: minisCount === 1 ? 'Show 1 product' : `Show ${minisCount} products`,
        }),
      ).toBeInTheDocument();

      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Filters (1)' })).toBeInTheDocument();
    });

    it('applies the drawer filters to the grid when closed with apply', async () => {
      const user = userEvent.setup();
      renderSection();
      await user.click(screen.getByRole('button', { name: 'Filters (0)' }));
      const drawer = screen.getByRole('dialog', { name: 'Filters' });
      await user.click(within(drawer).getByRole('checkbox', { name: /^Miniatures/ }));
      await user.click(within(drawer).getByRole('button', { name: /^Show / }));

      expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument();
      expect(cardCount()).toBe(expectedCount({ categories: ['minis'] }));
    });
  });
});
