import { parseReps, parseWeight } from '@/lib/sets';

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

/** The number the text stands for. `undefined`: not a number yet, so the old one stays. */
export function toValue(text: string, kind: NumberKind): number | null | undefined {
  return kind === 'weight' ? parseWeight(text) : parseReps(text);
}

/** What one press on + or − changes */
export const STEPS: Record<NumberKind, number> = { weight: 2.5, reps: 1 };

export function stepValue(value: number | null, kind: NumberKind, direction: -1 | 1) {
  const next = (value ?? 0) + direction * STEPS[kind];
  if (kind === 'reps') return Math.min(Math.max(next, 1), 999);
  // Below zero there is nothing to lift: no weight.
  return next > 0 ? Math.min(next, 9999) : null;
}
