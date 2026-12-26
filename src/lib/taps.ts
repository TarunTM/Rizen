export type Tap = {
  button: string;
  /** Where on the screen. A screen reader presses a button without a place. */
  x: number;
  y: number;
  /** When your finger was there, on the clock of the touch screen */
  touchedAt: number;
  /** When the app got to it. A busy phone can be late. */
  handledAt: number;
};

/** As with a double click on a computer. Nobody reads a new page or question this fast. */
export const SECOND_TAP_MS = 500;

/** Half of our smallest button. Further apart, you moved your thumb to another one. */
export const SAME_SPOT = 24;

type Options = {
  /** You press this button several times in a row, such as +30s. */
  repeat?: boolean;
  /** When the button appeared. On a slow phone, that is a while after the tap that opened it. */
  shownAt?: number;
};

/**
 * Many people tap twice, out of habit or in a hurry. The second tap would do the same thing again,
 * or press what has just appeared under their thumb. True if `tap` is such a second tap.
 */
export function isSecondTap(
  last: Tap | null,
  tap: Tap,
  { repeat = false, shownAt = 0 }: Options = {},
): boolean {
  if (last === null || (repeat && tap.button === last.button)) return false;
  const sameSpot = Math.hypot(tap.x - last.x, tap.y - last.y) <= SAME_SPOT;
  const quick =
    tap.touchedAt - last.touchedAt < SECOND_TAP_MS ||
    Math.abs(tap.handledAt - Math.max(last.handledAt, shownAt)) < SECOND_TAP_MS;
  return sameSpot && quick;
}
