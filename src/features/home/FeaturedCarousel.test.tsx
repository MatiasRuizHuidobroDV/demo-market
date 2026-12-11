import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Providers } from '@/app/providers';
import { getFeaturedProducts } from '@/data/productRepository';
import { FeaturedCarousel } from './FeaturedCarousel';

const featured = getFeaturedProducts();
const total = featured.length;

type MatchMedia = typeof window.matchMedia;
let originalMatchMedia: MatchMedia | undefined;

/** jsdom has no matchMedia; stub it so prefers-reduced-motion can be simulated. */
function stubReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as MatchMedia;
}

function renderCarousel() {
  return render(
    <Providers>
      <FeaturedCarousel />
    </Providers>,
  );
}

function slide(position: number) {
  return screen.getByRole('group', { name: `${position} of ${total}` });
}

describe('FeaturedCarousel', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
    originalMatchMedia = window.matchMedia;
    stubReducedMotion(false);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia as MatchMedia;
  });

  it('is a labelled carousel region with the featured heading', () => {
    renderCarousel();
    const region = screen.getByRole('region', { name: 'Featured products' });
    expect(region).toHaveAttribute('aria-roledescription', 'carousel');
    expect(region).toHaveAttribute('id', 'featured');
    expect(
      screen.getByRole('heading', { level: 2, name: 'Featured products' }),
    ).toBeInTheDocument();
  });

  it('shows the first slide and moves with the next and previous buttons', async () => {
    const user = userEvent.setup();
    renderCarousel();
    expect(slide(1)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(slide(2)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
    await user.click(screen.getByRole('button', { name: 'Previous slide' }));
    expect(slide(total)).toBeVisible();
  });

  it('jumps to a slide from its dot and marks that dot as current', async () => {
    const user = userEvent.setup();
    renderCarousel();
    const dot = screen.getByRole('button', { name: 'Go to slide 3' });
    await user.click(dot);
    expect(slide(3)).toBeVisible();
    expect(dot).toHaveAttribute('aria-current', 'true');
  });

  it('moves with the arrow keys while focus is inside the carousel', async () => {
    const user = userEvent.setup();
    renderCarousel();
    await user.click(screen.getByRole('button', { name: 'Next slide' }));
    expect(slide(2)).toBeVisible();

    await user.keyboard('{ArrowRight}');
    expect(slide(3)).toBeVisible();
    await user.keyboard('{ArrowLeft}');
    expect(slide(2)).toBeVisible();
  });

  it('toggles the autoplay label and announces politely only while paused', async () => {
    const user = userEvent.setup();
    renderCarousel();
    const pause = screen.getByRole('button', { name: 'Pause autoplay' });
    const viewport = slide(1).parentElement?.parentElement;
    expect(viewport).toHaveAttribute('aria-live', 'off');

    await user.click(pause);
    expect(screen.getByRole('button', { name: 'Play autoplay' })).toBeInTheDocument();
    expect(viewport).toHaveAttribute('aria-live', 'polite');
  });

  it('hides the autoplay control when reduced motion is requested', () => {
    stubReducedMotion(true);
    renderCarousel();
    expect(screen.queryByRole('button', { name: /autoplay/ })).not.toBeInTheDocument();
  });

  it('opens the buy dialog for the visible slide when Buy is clicked', async () => {
    const user = userEvent.setup();
    renderCarousel();
    const first = featured[0];
    if (!first) throw new Error('expected at least one featured product');
    const name = first.name.en;
    const buy = within(slide(1)).getByRole('button', { name: `Buy ${name}` });
    await user.click(buy);
    expect(screen.getByRole('dialog', { name: 'This is a demo page' })).toHaveTextContent(name);
  });
});
