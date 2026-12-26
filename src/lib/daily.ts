import { addDays, daysBetween, type Day } from '@/lib/date';
import { parseWeight, type Units } from '@/lib/units';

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
