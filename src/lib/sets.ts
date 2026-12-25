import { formatWeight, type Units } from '@/lib/units';

/** Seconds between two sets, for the list you choose from. */
export const REST_OPTIONS = [30, 60, 90, 120, 180, 240, 300];

/** 90 becomes "1 min 30 sec". */
export function formatRest(seconds: number): string {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return [min > 0 ? `${min} min` : '', sec > 0 || min === 0 ? `${sec} sec` : '']
    .filter((part) => part !== '')
    .join(' ');
}

/** One set. The weight is in kg, and empty if you only used your own body. */
type SetNumbers = { weight: number | null; reps: number };

/** "62.5 kg × 8", or "12 reps" without weight. */
export function formatSet({ weight, reps }: SetNumbers, units: Units): string {
  return weight === null ? `${reps} reps` : `${formatWeight(weight, units)} ${units} × ${reps}`;
}

/** "3 × 10", or "4 × 6–10" if the sets are different. With a weight: "3 × 10 · 60 kg". */
export function formatSets(sets: SetNumbers[], units: Units): string {
  const reps = `${sets.length} × ${formatRange(sets.map((set) => set.reps))}`;
  const weights = sets.map((set) => set.weight).filter((weight) => weight !== null);
  if (weights.length === 0) return reps;
  return `${reps} · ${formatRange(weights, (weight) => formatWeight(weight, units))} ${units}`;
}

function formatRange(numbers: number[], format: (value: number) => string = String): string {
  const min = format(Math.min(...numbers));
  const max = format(Math.max(...numbers));
  return min === max ? min : `${min}–${max}`;
}

/** Reads what someone typed so far. `undefined`: not a number we can use, so keep the old one. */
export function parseReps(text: string): number | undefined {
  return /^\d{1,3}$/.test(text.trim()) && Number(text) > 0 ? Number(text) : undefined;
}
