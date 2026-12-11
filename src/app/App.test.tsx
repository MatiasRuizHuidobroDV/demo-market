import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Providers } from './providers';
import { App } from './App';

// The shell needs the same providers as main.tsx (e.g. BuyDialogProvider for the carousel).
function renderApp() {
  return render(
    <Providers>
      <App />
    </Providers>,
  );
}

describe('App shell', () => {
  beforeEach(async () => {
    localStorage.clear();
    await i18n.changeLanguage('en');
  });

  it('has exactly one h1', () => {
    renderApp();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('renders header, main and footer landmarks', () => {
    renderApp();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('provides a skip link to main content', () => {
    renderApp();
    const skip = screen.getByRole('link', { name: 'Skip to content' });
    expect(skip).toHaveAttribute('href', '#main');
  });

  it('renders the featured and catalog placeholder sections with labelled headings', () => {
    renderApp();
    const main = screen.getByRole('main');
    const featured = within(main).getByRole('region', { name: 'Featured from the hoard' });
    const catalog = within(main).getByRole('region', { name: 'The Armoury' });
    expect(featured).toHaveAttribute('id', 'featured');
    expect(catalog).toHaveAttribute('id', 'catalog');
  });

  it('includes the language selector and demo banner in the header', () => {
    renderApp();
    const header = screen.getByRole('banner');
    expect(within(header).getByRole('combobox', { name: 'Language' })).toBeInTheDocument();
    expect(
      within(header).getByText('Demo forge — no orders are actually fulfilled.'),
    ).toBeInTheDocument();
  });
});
