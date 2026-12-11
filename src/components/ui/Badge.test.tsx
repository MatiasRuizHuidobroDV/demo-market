import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders its content', () => {
    render(<Badge>In stock</Badge>);
    expect(screen.getByText('In stock')).toBeInTheDocument();
  });

  it('applies the tone class', () => {
    render(<Badge tone="warning">Low stock</Badge>);
    expect(screen.getByText('Low stock').className).toMatch(/warning/);
  });
});
