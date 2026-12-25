import { formatNumber } from '@/lib/format';
import { formatWeight } from '@/lib/sets';

/** One set as you did it. The weight is empty if you only used your own body. */
export type LoggedSet = { weight: number | null; reps: number };

export const RECORD_KINDS = ['weight', 'oneRepMax', 'volume', 'reps'] as const;

/**
 * - `weight`: the heaviest weight
 * - `oneRepMax`: the most you could probably lift once, estimated from a set with more reps
 * - `volume`: the most weight × reps in one set
 * - `reps`: the most reps without extra weight. Otherwise push-ups could never earn a record.
 */
export type RecordKind = (typeof RECORD_KINDS)[number];

/** Your best value of each kind. Null if you never did a set that counts for it. */
export type Records = Record<RecordKind, number | null>;

/** With more reps than this, the estimate says little about strength. */
const MAX_REPS_FOR_ESTIMATE = 12;

/** Epley's formula, the usual one in training apps: 60 kg × 10 is about 80 kg × 1. */
export function estimateOneRepMax(weight: number, reps: number): number | null {
  if (weight <= 0 || reps < 1 || reps > MAX_REPS_FOR_ESTIMATE) return null;
  return reps === 1 ? weight : weight * (1 + reps / 30);
}

/** What one set is worth for each kind of record */
function valuesOf({ weight, reps }: LoggedSet): Records {
  if (weight === null) return { weight: null, oneRepMax: null, volume: null, reps };
  return { weight, oneRepMax: estimateOneRepMax(weight, reps), volume: weight * reps, reps: null };
}

export function bestOf(sets: LoggedSet[]): Records {
  const best: Records = { weight: null, oneRepMax: null, volume: null, reps: null };
  for (const set of sets) {
    const values = valuesOf(set);
    for (const kind of RECORD_KINDS) {
      const value = values[kind];
      if (value !== null && (best[kind] === null || value > best[kind])) best[kind] = value;
    }
  }
  return best;
}

export type PersonalRecord = {
  kind: RecordKind;
  value: number;
  /** Which of the new sets did it, starting at 0 */
  setIndex: number;
};

/**
 * The records you broke in one exercise. `before` holds everything you did earlier.
 * The first time sets the bar, so it is never a record itself. Doing the same again isn't either.
 */
export function findRecords(before: LoggedSet[], now: LoggedSet[]): PersonalRecord[] {
  const old = bestOf(before);
  const best = bestOf(now);

  return RECORD_KINDS.flatMap((kind) => {
    const value = best[kind];
    const previous = old[kind];
    if (value === null || previous === null || value <= previous) return [];
    return [{ kind, value, setIndex: now.findIndex((set) => valuesOf(set)[kind] === value) }];
  });
}

/** "Heaviest weight: 62.5 kg" */
export function describeRecord({ kind, value }: Pick<PersonalRecord, 'kind' | 'value'>): string {
  switch (kind) {
    case 'weight':
      return `Heaviest weight: ${formatWeight(value)} kg`;
    case 'oneRepMax':
      return `Estimated 1-rep max: ${formatWeight(Math.round(value * 10) / 10)} kg`;
    case 'volume':
      return `Best set: ${formatNumber(value)} kg in total`;
    case 'reps':
      return `Most reps: ${value}`;
  }
}
