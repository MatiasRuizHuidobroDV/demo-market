/** Horizontal drag distance, in px, that counts as a swipe. */
export const SWIPE_THRESHOLD_PX = 50;

/**
 * Maps a horizontal drag (end x minus start x) to a slide step.
 * Dragging right-to-left (dx < 0) moves to the next slide; left-to-right moves back.
 * Drags shorter than `threshold` are ignored (0).
 */
export function swipeStep(dx: number, threshold = SWIPE_THRESHOLD_PX): -1 | 0 | 1 {
  if (Math.abs(dx) < threshold) return 0;
  return dx < 0 ? 1 : -1;
}
