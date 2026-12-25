import {
  bestOf,
  describeRecord,
  estimateOneRepMax,
  findRecords,
  topSet,
  type LoggedSet,
} from '@/lib/pr';
import { formatWeight, parseWeight } from '@/lib/units';

const set = (weight: number | null, reps: number): LoggedSet => ({ weight, reps });
const kinds = (before: LoggedSet[], now: LoggedSet[]) =>
  findRecords(before, now).map(({ kind }) => kind);

describe('estimateOneRepMax', () => {
  it('uses the Epley formula', () => {
    expect(estimateOneRepMax(60, 10)).toBeCloseTo(80);
    expect(estimateOneRepMax(100, 5)).toBeCloseTo(116.67);
  });

  it('is the weight itself for one rep', () => {
    expect(estimateOneRepMax(120, 1)).toBe(120);
  });

  it('gives no estimate for long sets or without weight', () => {
    expect(estimateOneRepMax(40, 12)).not.toBeNull();
    expect(estimateOneRepMax(40, 13)).toBeNull();
    expect(estimateOneRepMax(0, 5)).toBeNull();
    expect(estimateOneRepMax(40, 0)).toBeNull();
  });
});

describe('bestOf', () => {
  it('takes the best of each kind, also from different sets', () => {
    expect(bestOf([set(100, 1), set(60, 12), set(80, 8)])).toEqual({
      weight: 100,
      oneRepMax: 80 * (1 + 8 / 30),
      volume: 720,
      reps: null,
    });
  });

  it('keeps sets without weight apart', () => {
    expect(bestOf([set(null, 15), set(10, 5)])).toMatchObject({ weight: 10, volume: 50, reps: 15 });
  });

  it('has no records without sets', () => {
    expect(bestOf([])).toEqual({ weight: null, oneRepMax: null, volume: null, reps: null });
  });
});

describe('topSet', () => {
  it('takes the heaviest set, and of those the one with the most reps', () => {
    expect(topSet([set(80, 5), set(60, 12), set(80, 8), set(80, 6)])).toEqual(set(80, 8));
  });

  it('prefers a set with weight, and else takes the most reps', () => {
    expect(topSet([set(null, 15), set(5, 6)])).toEqual(set(5, 6));
    expect(topSet([set(null, 12), set(null, 15)])).toEqual(set(null, 15));
    expect(topSet([])).toBeUndefined();
  });
});

describe('findRecords', () => {
  it('finds nothing the first time you do an exercise', () => {
    expect(findRecords([], [set(60, 10), set(70, 8)])).toEqual([]);
  });

  it('finds nothing if you repeat or stay below your best', () => {
    expect(findRecords([set(60, 10)], [set(60, 10), set(55, 10)])).toEqual([]);
  });

  it('counts a heavier weight, and says which set it was', () => {
    // 62.5 × 6 is heavier, but its volume and estimate stay below 60 × 10.
    expect(findRecords([set(60, 10)], [set(60, 10), set(62.5, 6)])).toEqual([
      { kind: 'weight', value: 62.5, setIndex: 1 },
    ]);
  });

  it('counts more reps with the same weight as a better estimate and volume', () => {
    expect(kinds([set(60, 8)], [set(60, 9)])).toEqual(['oneRepMax', 'volume']);
  });

  it('counts only volume for a long, light set', () => {
    expect(kinds([set(60, 10)], [set(40, 20)])).toEqual(['volume']);
  });

  it('counts more reps without weight, such as push-ups', () => {
    expect(findRecords([set(null, 12)], [set(null, 10), set(null, 15)])).toEqual([
      { kind: 'reps', value: 15, setIndex: 1 },
    ]);
  });

  it('does not compare sets with weight to sets without', () => {
    // The first pull-ups with a belt, and the first time someone fills in the weight.
    expect(findRecords([set(null, 10)], [set(10, 6)])).toEqual([]);
    expect(findRecords([set(60, 10)], [set(null, 30)])).toEqual([]);
  });

  it('names the first set that reached the record', () => {
    expect(findRecords([set(60, 5)], [set(65, 5), set(65, 5)])[0]?.setIndex).toBe(0);
  });

  it('is not fooled by switching between kg and lb', () => {
    // Type every weight again exactly as the app shows it in the other units.
    for (const [from, to] of [
      ['kg', 'lb'],
      ['lb', 'kg'],
    ] as const) {
      for (let typed = 2.5; typed <= 300; typed += 2.5) {
        const lifted = parseWeight(String(typed), from)!;
        const again = parseWeight(formatWeight(lifted, to), to)!;
        expect(findRecords([set(lifted, 12)], [set(again, 12)])).toEqual([]);
        // One more rep still counts, also with a very light weight.
        expect(kinds([set(lifted, 20)], [set(again, 21)])).toEqual(['volume']);
      }
    }
  });

  it('counts the smallest step up in both units', () => {
    expect(kinds([set(60, 1)], [set(60.25, 1)])).toEqual(['weight', 'oneRepMax', 'volume']);
    const [before, now] = [parseWeight('135', 'lb')!, parseWeight('135.5', 'lb')!];
    expect(kinds([set(before, 1)], [set(now, 1)])).toEqual(['weight', 'oneRepMax', 'volume']);
  });
});

test('describeRecord says what you broke, in your units', () => {
  expect(describeRecord({ kind: 'weight', value: 62.5 }, 'kg')).toBe('Heaviest weight: 62.5 kg');
  expect(describeRecord({ kind: 'weight', value: 100 }, 'lb')).toBe('Heaviest weight: 220.5 lb');
  expect(describeRecord({ kind: 'oneRepMax', value: 93.333 }, 'kg')).toBe(
    'Estimated 1-rep max: 93.3 kg',
  );
  expect(describeRecord({ kind: 'volume', value: 1200 }, 'lb')).toBe(
    'Best set: 2,646 lb in total',
  );
  expect(describeRecord({ kind: 'reps', value: 15 }, 'lb')).toBe('Most reps: 15');
});
