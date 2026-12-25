import { parseReps } from '@/lib/sets';
import { parseWeight, type Units } from '@/lib/units';

export type NumberKind = 'weight' | 'reps';

/** What a field may contain while you type: "62." is fine on the way to 62.5. */
const ALLOWED: Record<NumberKind, RegExp> = {
  weight: /^\d{1,4}(\.\d{0,2})?$/,
  reps: /^\d{1,3}$/,
};

/** The text after pressing a digit or the point. A key that makes no sense changes nothing. */
export function typeKey(text: string, key: string, kind: NumberKind): string {
  const isDigit = key !== '.';
  const next = text === '' && !isDigit ? '0.' : text === '0' && isDigit ? key : text + key;
  return ALLOWED[kind].test(next) ? next : text;
}

/**
 * The number to save for this text, a weight in kg. `undefined`: not a number yet, so the old one
 * stays.
 */
export function toValue(text: string, kind: NumberKind, units: Units): number | null | undefined {
  return kind === 'weight' ? parseWeight(text, units) : parseReps(text);
}

/** What one press on + or − changes: the smallest pair of plates in most gyms. */
export function stepOf(kind: NumberKind, units: Units): number {
  if (kind === 'reps') return 1;
  return units === 'kg' ? 2.5 : 5;
}

/** The text after pressing + or −. Counts on from the number you see, in kg or lb. */
export function stepText(
  text: string,
  kind: NumberKind,
  direction: -1 | 1,
  units: Units,
): string {
  const next = Number(text) + direction * stepOf(kind, units);
  if (kind === 'reps') return String(Math.min(Math.max(next, 1), 999));
  // Below zero there is nothing to lift: no weight.
  return next > 0 ? String(Math.round(Math.min(next, 9999) * 100) / 100) : '';
}
