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
    expect(screen.getByText('Demo site — nothing here is for sale.')).toBeInTheDocument();
    unmount();

    await i18n.changeLanguage('es');
    render(<DemoBanner />);
    expect(screen.getByText('Sitio demo — nada de aquí está a la venta.')).toBeInTheDocument();
  });
});
