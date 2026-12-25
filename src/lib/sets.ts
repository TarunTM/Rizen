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

/** 62.5 becomes "62.5" and 60 becomes "60". */
export function formatWeight(kg: number): string {
  return String(roundWeight(kg));
}

const roundWeight = (kg: number) => Math.round(kg * 100) / 100;

/** One set: "62.5 kg × 8", or "12 reps" without weight. */
export function formatSet({ weight, reps }: { weight: number | null; reps: number }): string {
  return weight === null ? `${reps} reps` : `${formatWeight(weight)} kg × ${reps}`;
}

/** "3 × 10", or "4 × 6–10" if the sets are different. With a weight: "3 × 10 · 60 kg". */
export function formatSets(sets: { reps: number; weight: number | null }[]): string {
  const reps = `${sets.length} × ${formatRange(sets.map((set) => set.reps))}`;
  const weights = sets.map((set) => set.weight).filter((weight) => weight !== null);
  return weights.length > 0 ? `${reps} · ${formatRange(weights.map(roundWeight))} kg` : reps;
}

function formatRange(numbers: number[]): string {
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  return min === max ? String(min) : `${min}–${max}`;
}

// Both functions read what someone typed so far. `undefined` means: not a number we can use, so
// keep the old one.

export function parseReps(text: string): number | undefined {
  return /^\d{1,3}$/.test(text.trim()) && Number(text) > 0 ? Number(text) : undefined;
}

/** An empty field is fine: no weight yet, or only your own body. A comma works like a point. */
export function parseWeight(text: string): number | null | undefined {
  const cleaned = text.trim().replace(',', '.');
  if (cleaned === '') return null;
  if (!/^(\d{1,4}(\.\d*)?|\.\d+)$/.test(cleaned)) return undefined;

  const kg = roundWeight(Number(cleaned));
  return kg > 0 ? kg : null;
}
