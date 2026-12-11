import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { Rating } from './Rating';

describe('Rating', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('exposes a localized accessible label', () => {
    render(<Rating value={4.5} />);
    expect(screen.getByRole('img', { name: 'Rated 4.5 out of 5' })).toBeInTheDocument();
  });

  it('shows the rating count with plural handling', () => {
    const { rerender } = render(<Rating value={4} count={1} />);
    expect(screen.getByText('1 rating')).toBeInTheDocument();
    rerender(<Rating value={4} count={1234} />);
    expect(screen.getByText('1,234 ratings')).toBeInTheDocument();
  });

  it('uses the Spanish label when the locale is es', async () => {
    await i18n.changeLanguage('es');
    render(<Rating value={4.5} count={2} />);
    expect(screen.getByRole('img', { name: 'Valorado con 4,5 de 5' })).toBeInTheDocument();
    expect(screen.getByText('2 valoraciones')).toBeInTheDocument();
  });

  it('clamps out-of-range values', () => {
    render(<Rating value={9} />);
    expect(screen.getByRole('img', { name: 'Rated 5 out of 5' })).toBeInTheDocument();
  });
});
