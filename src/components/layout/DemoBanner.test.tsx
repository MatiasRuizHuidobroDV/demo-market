import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/i18n';
import i18n from '@/i18n';
import { DemoBanner } from './DemoBanner';

describe('DemoBanner', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('shows the localized demo notice', async () => {
    const { unmount } = render(<DemoBanner />);
    expect(screen.getByText('Demo forge — no orders are actually fulfilled.')).toBeInTheDocument();
    unmount();

    await i18n.changeLanguage('es');
    render(<DemoBanner />);
    expect(screen.getByText('Forja demo — no se atiende ningún pedido real.')).toBeInTheDocument();
  });
});
