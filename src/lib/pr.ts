import { formatEstimate, formatVolume, formatWeight, type Units } from '@/lib/units';

/** One set as you did it. The weight is in kg, and empty if you only used your own body. */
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

/** 85 lb is 38.56 kg but reads as 38.6 kg. Typing what you see can differ this much. */
const ROUNDING_KG = 0.06;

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

/** The set to be proud of: the heaviest, and of those the one with the most reps. */
export function topSet<T extends LoggedSet>(sets: T[]): T | undefined {
  return [...sets].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0) || b.reps - a.reps)[0];
}

export type PersonalRecord = {
  kind: RecordKind;
  value: number;
  /** Which of the new sets did it, starting at 0 */
  setIndex: number;
};

/** A weight you lifted before stays exactly that weight, also if you switched from kg to lb. */
function asBefore(weight: number | null, before: LoggedSet[]): number | null {
  if (weight === null) return null;
  const same = before.find(
    (set) => set.weight !== null && Math.abs(set.weight - weight) < ROUNDING_KG,
  );
  return same?.weight ?? weight;
}

/**
 * The records you broke in one exercise. `before` holds everything you did earlier.
 * The first time sets the bar, so it is never a record itself. Doing the same again isn't either.
 */
export function findRecords(before: LoggedSet[], now: LoggedSet[]): PersonalRecord[] {
  const old = bestOf(before);
  const done = now.map(({ weight, reps }) => ({ weight: asBefore(weight, before), reps }));
  const best = bestOf(done);

  return RECORD_KINDS.flatMap((kind) => {
    const value = best[kind];
    const previous = old[kind];
    if (value === null || previous === null || value <= previous) return [];
    return [{ kind, value, setIndex: done.findIndex((set) => valuesOf(set)[kind] === value) }];
  });
}

/** "Heaviest weight: 62.5 kg" */
export function describeRecord(
  { kind, value }: Pick<PersonalRecord, 'kind' | 'value'>,
  units: Units,
): string {
  switch (kind) {
    case 'weight':
      return `Heaviest weight: ${formatWeight(value, units)} ${units}`;
    case 'oneRepMax':
      return `Estimated 1-rep max: ${formatEstimate(value, units)}`;
    case 'volume':
      return `Best set: ${formatVolume(value, units)} in total`;
    case 'reps':
      return `Most reps: ${value}`;
  }
}
