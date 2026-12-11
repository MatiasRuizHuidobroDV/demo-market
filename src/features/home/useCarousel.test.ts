import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCarousel, wrapIndex, type UseCarouselOptions } from './useCarousel';

const base: UseCarouselOptions = { count: 3, intervalMs: 5000, autoplayEnabled: true };

function setup(overrides: Partial<UseCarouselOptions> = {}) {
  return renderHook(() => useCarousel({ ...base, ...overrides }));
}

describe('wrapIndex', () => {
  it('wraps values into [0, count) in both directions', () => {
    expect(wrapIndex(3, 3)).toBe(0);
    expect(wrapIndex(-1, 3)).toBe(2);
    expect(wrapIndex(7, 3)).toBe(1);
    expect(wrapIndex(0, 0)).toBe(0);
  });
});

describe('useCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('autoplays one slide per interval and loops back to the first', () => {
    const { result } = setup();
    expect(result.current.index).toBe(0);
    expect(result.current.isPlaying).toBe(true);

    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(1);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(2);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(0);
  });

  it('does not advance before the interval has elapsed', () => {
    const { result } = setup();
    act(() => vi.advanceTimersByTime(4999));
    expect(result.current.index).toBe(0);
  });

  it('next and prev wrap around and stop autoplay', () => {
    const { result } = setup();
    act(() => result.current.prev());
    expect(result.current.index).toBe(2);
    expect(result.current.isPlaying).toBe(false);

    act(() => result.current.next());
    expect(result.current.index).toBe(0);
  });

  it('a manual step stops autoplay until the user starts it again', () => {
    const { result } = setup();
    act(() => result.current.next());
    expect(result.current.index).toBe(1);

    act(() => vi.advanceTimersByTime(20000));
    expect(result.current.index).toBe(1);

    act(() => result.current.togglePlaying());
    expect(result.current.isPlaying).toBe(true);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(2);
  });

  it('pausing with the toggle stops autoplay', () => {
    const { result } = setup();
    act(() => result.current.togglePlaying());
    expect(result.current.isPlaying).toBe(false);

    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.index).toBe(0);
  });

  it('goTo jumps to a slide and wraps out-of-range indexes', () => {
    const { result } = setup();
    act(() => result.current.goTo(1));
    expect(result.current.index).toBe(1);
    act(() => result.current.goTo(4));
    expect(result.current.index).toBe(1);
    act(() => result.current.goTo(-1));
    expect(result.current.index).toBe(2);
  });

  it('suspension holds autoplay and release resumes it with a full interval', () => {
    const { result } = setup();
    act(() => result.current.setSuspended(true));
    act(() => vi.advanceTimersByTime(20000));
    expect(result.current.index).toBe(0);
    expect(result.current.isPlaying).toBe(true);

    act(() => result.current.setSuspended(false));
    act(() => vi.advanceTimersByTime(4999));
    expect(result.current.index).toBe(0);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.index).toBe(1);
  });

  it('suspension does not resume autoplay the user has paused', () => {
    const { result } = setup();
    act(() => result.current.togglePlaying());
    act(() => result.current.setSuspended(true));
    act(() => result.current.setSuspended(false));
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.index).toBe(0);
  });

  it('never autoplays when autoplay is disabled', () => {
    const { result } = setup({ autoplayEnabled: false });
    expect(result.current.isPlaying).toBe(false);
    act(() => vi.advanceTimersByTime(20000));
    expect(result.current.index).toBe(0);
  });

  it('does not autoplay with fewer than two slides', () => {
    const { result } = setup({ count: 1 });
    expect(result.current.isPlaying).toBe(false);
    act(() => vi.advanceTimersByTime(20000));
    expect(result.current.index).toBe(0);
  });
});
