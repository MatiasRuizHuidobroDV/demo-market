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
    expect(
      screen.getByText(
        'Hoardforge is a demo project: no miniatures are actually printed, painted or shipped.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(`© ${new Date().getFullYear()} Hoardforge`)).toBeInTheDocument();
  });

  it('credits Paralelo with its logo at the bottom of the page', () => {
    render(<Footer />);
    expect(screen.getByText('Built by')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Paralelo' })).toHaveAttribute(
      'src',
      expect.stringContaining('images/brand/paralelo-logo.svg'),
    );
  });
});
