import { isSecondTap, SAME_SPOT, SECOND_TAP_MS, type Tap } from './taps';

const NOON = 1_800_000_000_000;

/** `after`: how many milliseconds after the first tap. `late`: how long the phone was busy. */
const tap = (button: string, { after = 0, late = 0, x = 200, y = 700 } = {}): Tap => ({
  button,
  x,
  y,
  touchedAt: 5_000 + after,
  handledAt: NOON + after + late,
});

const first = tap('Discard workout');

describe('isSecondTap', () => {
  it('is a quick tap on whatever appeared at the same spot', () => {
    expect(isSecondTap(first, tap('Yes, discard', { after: 150 }))).toBe(true);
    expect(isSecondTap(first, tap('Yes, discard', { after: SECOND_TAP_MS - 1 }))).toBe(true);
  });

  it('is a quick tap on the same button, so nothing happens twice', () => {
    expect(isSecondTap(first, tap('Discard workout', { after: 150 }))).toBe(true);
  });

  it('allows for a thumb that moves a little', () => {
    const near = tap('Yes, discard', { after: 150, x: 200 + SAME_SPOT });
    const next = tap('Yes, discard', { after: 150, x: 200 + SAME_SPOT + 1 });
    expect(isSecondTap(first, near)).toBe(true);
    expect(isSecondTap(first, next)).toBe(false);
  });

  it('is not a tap after you had time to look', () => {
    expect(isSecondTap(first, tap('Yes, discard', { after: SECOND_TAP_MS }))).toBe(false);
    expect(isSecondTap(first, tap('Discard workout', { after: 5000 }))).toBe(false);
  });

  it('is not a tap on another spot, however quick: ticking set after set', () => {
    const set1 = tap('Set 1 done');
    expect(isSecondTap(set1, tap('Set 2 done', { after: 80, y: 752 }))).toBe(false);
  });

  it('is not the very first tap', () => {
    expect(isSecondTap(null, first)).toBe(false);
  });

  describe('a button you press several times in a row', () => {
    const repeat = true;

    it('counts every time', () => {
      expect(isSecondTap(tap('+30s'), tap('+30s', { after: 80 }), { repeat })).toBe(false);
    });

    it('does not count when it has just appeared under your thumb', () => {
      const field = tap('Weight');
      expect(isSecondTap(field, tap('keypad', { after: 80 }), { repeat })).toBe(true);
    });
  });

  describe('on a slow phone', () => {
    it('waits until the button was there for a moment', () => {
      const shownAt = NOON + 900;
      const soon = tap('Next', { after: 1000 });
      const later = tap('Next', { after: 900 + SECOND_TAP_MS });
      expect(isSecondTap(first, soon, { shownAt })).toBe(true);
      expect(isSecondTap(first, later, { shownAt })).toBe(false);
    });

    it('notices two quick taps, also if the app only gets to the second one later', () => {
      const late = tap('Duplicate', { after: 200, late: 1500 });
      expect(isSecondTap(tap('Duplicate'), late)).toBe(true);
    });
  });

  it('lets a screen reader press anything: it has no place on the screen', () => {
    const spoken = { ...tap('Yes, discard', { after: 150 }), x: undefined, y: undefined };
    expect(isSecondTap(first, spoken as unknown as Tap)).toBe(false);
  });

  it('keeps working when the clock of the phone is set back', () => {
    const later = { ...tap('Next', { after: 2000 }), handledAt: NOON - 3_600_000 };
    expect(isSecondTap(first, later)).toBe(false);
  });
});
