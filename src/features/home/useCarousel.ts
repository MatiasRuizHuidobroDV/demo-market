import { useCallback, useEffect, useState } from 'react';

export interface UseCarouselOptions {
  /** Number of slides. */
  count: number;
  /** Autoplay interval per slide, in milliseconds. */
  intervalMs: number;
  /** False disables autoplay entirely (e.g. prefers-reduced-motion). */
  autoplayEnabled: boolean;
}

export interface CarouselState {
  /** Index of the visible slide, 0-based. */
  index: number;
  /** Whether autoplay is currently running (after suspension is considered). */
  isPlaying: boolean;
  next(): void;
  prev(): void;
  /** Jump to a slide; wraps out-of-range indexes. */
  goTo(index: number): void;
  /** Start or pause autoplay. */
  togglePlaying(): void;
  /**
   * Temporarily hold autoplay, e.g. while hovered or focused. Releasing it resumes
   * autoplay only if the user has not paused it.
   */
  setSuspended(suspended: boolean): void;
}

/** Wraps `value` into `[0, count)`, so the carousel loops in both directions. */
export function wrapIndex(value: number, count: number): number {
  if (count <= 0) return 0;
  return ((value % count) + count) % count;
}

/**
 * Slide index, autoplay timer and navigation for the featured carousel.
 * Any manual navigation stops autoplay until the user starts it again.
 */
export function useCarousel({
  count,
  intervalMs,
  autoplayEnabled,
}: UseCarouselOptions): CarouselState {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoplayEnabled);
  const [suspended, setSuspended] = useState(false);

  const isPlaying = playing && autoplayEnabled;

  const stepTo = useCallback(
    (compute: (current: number) => number) => {
      setIndex((current) => wrapIndex(compute(current), count));
      setPlaying(false);
    },
    [count],
  );

  const next = useCallback(() => stepTo((i) => i + 1), [stepTo]);
  const prev = useCallback(() => stepTo((i) => i - 1), [stepTo]);
  const goTo = useCallback((target: number) => stepTo(() => target), [stepTo]);
  const togglePlaying = useCallback(() => setPlaying((p) => !p), []);

  // One timeout per slide: each slide gets the full interval, and the timer restarts
  // whenever the slide, the suspension or the play state changes.
  useEffect(() => {
    if (!isPlaying || suspended || count < 2) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => wrapIndex(current + 1, count));
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, suspended, index, count, intervalMs]);

  return {
    index: wrapIndex(index, count),
    isPlaying: isPlaying && count >= 2,
    next,
    prev,
    goTo,
    togglePlaying,
    setSuspended,
  };
}
