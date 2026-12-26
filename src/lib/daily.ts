import { addDays, daysBetween, type Day } from '@/lib/date';
import { parseWeight, toUnits, type Units } from '@/lib/units';

/** One number for one day: your weight in kg, or your steps */
export type DayValue = { day: Day; value: number };

/** What we keep. Outside of this it is a typing mistake, such as 705 for 70.5. */
const WEIGHT_KG = { min: 20, max: 400 };
const MAX_STEPS = 200_000;

/** In kg. Null for an empty field, `undefined` if it can't be somebody's weight. */
export function parseBodyWeight(text: string, units: Units): number | null | undefined {
  const kg = parseWeight(text, units);
  if (kg === null) return text.trim() === '' ? null : undefined;
  return kg !== undefined && kg >= WEIGHT_KG.min && kg <= WEIGHT_KG.max ? kg : undefined;
}

/** "8,240" and "8240". Null for an empty field, `undefined` if it isn't a number of steps. */
export function parseSteps(text: string): number | null | undefined {
  const cleaned = text.replace(/[\s,.]/g, '');
  if (cleaned === '') return text.trim() === '' ? null : undefined;
  if (!/^\d+$/.test(cleaned)) return undefined;
  const steps = Number(cleaned);
  return steps <= MAX_STEPS ? steps : undefined;
}

/**
 * The average of the 7 days up to this one. Weight goes up and down by a kilo or two from water and
 * food alone, so this says more than one morning. Days you skipped don't count.
 */
export function averageAt(values: DayValue[], day: Day): number | null {
  const week = values.filter((entry) => {
    const ago = daysBetween(entry.day, day);
    return ago >= 0 && ago < 7;
  });
  if (week.length === 0) return null;
  return week.reduce((sum, { value }) => sum + value, 0) / week.length;
}

/** How much this week's average differs from the one a week before. Null without both. */
export function weekChange(values: DayValue[], day: Day): number | null {
  const now = averageAt(values, day);
  const before = averageAt(values, addDays(day, -7));
  return now === null || before === null ? null : now - before;
}

/** A graph shows at least this much, so a small change doesn't look like a big one. */
const MIN_RANGE_KG = 2;
const LINE_STEPS = [1, 2, 5, 10, 20, 50, 100, 200];
/** More would get in the way of the graph. */
const MAX_LINES = 5;

/**
 * What a weight graph shows, in your units: from `min` to `max`, with lines at round weights. The
 * lines don't decide the range: then half of the graph could be empty.
 */
export function weightScale(kilos: number[], units: Units) {
  const low = Math.min(...kilos);
  const high = Math.max(...kilos);
  const extra = Math.max(MIN_RANGE_KG - (high - low), 0) / 2;
  const min = toUnits(low - extra, units);
  const max = toUnits(high + extra, units);

  const linesAt = (step: number) => {
    const first = Math.ceil(min / step);
    const count = Math.floor(max / step) - first + 1;
    return Array.from({ length: count }, (_, i) => (first + i) * step);
  };
  const step = LINE_STEPS.find((size) => linesAt(size).length <= MAX_LINES)!;
  return { min, max, lines: linesAt(step) };
}

/**
 * Your steps of a day, from what you typed and what your phone counted. The higher one: a number you
 * typed at noon is behind by the evening, and a phone on your desk misses what your watch saw.
 */
export function stepsOf(typed: number | null, counted: number | null): number | null {
  if (typed === null || counted === null) return typed ?? counted;
  return Math.max(typed, counted);
}

/**
 * The days Health Connect has steps for. `startTime` is the phone's own time, "2026-12-26T00:00".
 * A day of 0 is a day nobody counted, so you can still type that one.
 */
export function toCountedSteps(days: { startTime: string; count: number }[]): DayValue[] {
  return days
    .map(({ startTime, count }) => ({ day: startTime.slice(0, 10), value: Math.round(count) }))
    .filter(({ value }) => value > 0);
}
