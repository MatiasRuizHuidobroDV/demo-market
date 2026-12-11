import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Footer } from './Footer';

describe('Footer', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('renders the demo disclaimer and the current year', () => {
    render(<Footer />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText('This is a demo project. Nothing here is for sale.')).toBeInTheDocument();
    expect(screen.getByText(`© ${new Date().getFullYear()} Demo Market`)).toBeInTheDocument();
  });
});
