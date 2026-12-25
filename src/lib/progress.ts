/** How much of a goal is done, from 0 to 1. A missing or zero goal counts as 0. */
export function toProgress(value: number, max: number): number {
  if (!(value > 0) || !(max > 0)) return 0;
  return Math.min(value / max, 1);
}

/** Whole percent for display. Rounds down, so it never says 100% before the goal is reached. */
export function toPercent(progress: number): number {
  // The tiny extra corrects decimal maths: 0.57 * 100 comes out as 56.99999999999999.
  return Math.floor(progress * 100 + 1e-9);
}
