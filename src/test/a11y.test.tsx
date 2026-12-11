import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import * as matchers from 'vitest-axe/matchers';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Providers } from '@/app/providers';
import { App } from '@/app/App';

expect.extend(matchers);

// jsdom cannot compute layout or colours, so the colour-contrast rule always returns
// "incomplete" here. Contrast is verified in the browser with Lighthouse (see .specs/qa-report.md).
const AXE_OPTIONS = {
  rules: {
    'color-contrast': { enabled: false },
  },
};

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

describe('accessibility (axe)', () => {
  beforeEach(async () => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
    await i18n.changeLanguage('en');
  });

  it('has no axe violations on the rendered app (desktop layout, EN)', async () => {
    stubViewport(true);
    const { container } = renderApp();
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it('has no axe violations on the rendered app (mobile drawer layout, ES)', async () => {
    stubViewport(false);
    await i18n.changeLanguage('es');
    const { container } = renderApp();
    expect(await axe(container, AXE_OPTIONS)).toHaveNoViolations();
  });

  it('has no axe violations on the open buy dialog', async () => {
    stubViewport(true);
    const user = userEvent.setup();
    renderApp();

    await user.click(
      within(screen.getByRole('region', { name: 'Catalog' })).getByRole('button', {
        name: 'Buy Wireless Headphones',
      }),
    );
    const dialog = screen.getByRole('dialog', { name: 'This is a demo page' });
    expect(await axe(dialog, AXE_OPTIONS)).toHaveNoViolations();
  });

  it('has no axe violations with the mobile filter drawer open', async () => {
    stubViewport(false);
    const user = userEvent.setup();
    renderApp();

    const catalog = screen.getByRole('region', { name: 'Catalog' });
    await user.click(within(catalog).getByRole('button', { name: 'Filters (0)' }));
    const drawer = screen.getByRole('dialog', { name: 'Filters' });
    expect(await axe(drawer, AXE_OPTIONS)).toHaveNoViolations();
  });
});
