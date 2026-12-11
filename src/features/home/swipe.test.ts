import { describe, expect, it } from 'vitest';
import { SWIPE_THRESHOLD_PX, swipeStep } from './swipe';

describe('swipeStep', () => {
  it('moves forward for a right-to-left drag past the threshold', () => {
    expect(swipeStep(-SWIPE_THRESHOLD_PX)).toBe(1);
    expect(swipeStep(-120)).toBe(1);
  });

  it('moves back for a left-to-right drag past the threshold', () => {
    expect(swipeStep(SWIPE_THRESHOLD_PX)).toBe(-1);
    expect(swipeStep(120)).toBe(-1);
  });

  it('ignores drags shorter than the threshold', () => {
    expect(swipeStep(0)).toBe(0);
    expect(swipeStep(-(SWIPE_THRESHOLD_PX - 1))).toBe(0);
    expect(swipeStep(SWIPE_THRESHOLD_PX - 1)).toBe(0);
  });

  it('accepts a custom threshold', () => {
    expect(swipeStep(-10, 5)).toBe(1);
  });
});
