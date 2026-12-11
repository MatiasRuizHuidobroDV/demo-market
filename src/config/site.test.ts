import { describe, expect, it } from 'vitest';
import { assetUrl } from './site';

describe('assetUrl', () => {
  it('prefixes the path with import.meta.env.BASE_URL', () => {
    expect(assetUrl('images/x.svg')).toBe(`${import.meta.env.BASE_URL}images/x.svg`);
  });

  it('ignores leading slashes so the base is not doubled', () => {
    expect(assetUrl('/images/x.svg')).toBe(`${import.meta.env.BASE_URL}images/x.svg`);
  });
});
