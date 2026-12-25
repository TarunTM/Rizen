import { EXERCISES } from '@/db/library/exercises';
import { filterExercises, type ExerciseFilter } from '@/lib/exerciseSearch';

function find(query: string, filter: Partial<ExerciseFilter> = {}) {
  return filterExercises(EXERCISES, { query, group: null, equipment: null, ...filter });
}

const names = (query: string) => find(query).map((exercise) => exercise.name);

describe('search', () => {
  test.each([
    ['bench', 'Barbell Bench Press'],
    ['BENCH PRESS', 'Barbell Bench Press'],
    ['  squat ', 'Barbell Back Squat'],
    // Any order, and only the start of each word
    ['press leg', 'Leg Press'],
    ['db sh pr', 'Dumbbell Shoulder Press'],
    // Written differently than in the library
    ['pushup', 'Push-Up'],
    ['push ups', 'Push-Up'],
    ['pull down', 'Lat Pulldown'],
    ['skullcrusher', 'Skull Crusher'],
    ['tbar', 'T-Bar Row'],
    ['dips', 'Chest Dip'],
    ['crunches', 'Crunch'],
    // Short forms
    ['ohp', 'Barbell Overhead Press'],
    ['rdl', 'Romanian Deadlift'],
    ['military press', 'Barbell Overhead Press'],
    // The name comes before the muscle
    ['chest press', 'Machine Chest Press'],
    ['shoulder press', 'Dumbbell Shoulder Press'],
  ])('"%s" starts with %s', (query, first) => {
    expect(names(query)[0]).toBe(first);
  });

  test('finds a muscle by name', () => {
    expect(new Set(find('lats').map((exercise) => exercise.muscle))).toEqual(new Set(['lats']));
    expect(names('biceps')).toContain('Hammer Curl');
  });

  test('finds equipment by its short form', () => {
    expect(new Set(find('kb').map((exercise) => exercise.equipment))).toEqual(
      new Set(['kettlebell']),
    );
  });

  test('an empty search shows everything in the normal order', () => {
    expect(find('')).toEqual(EXERCISES);
    expect(find('   ')).toEqual(EXERCISES);
  });

  test('finds nothing for words that are not there', () => {
    expect(find('swimming')).toEqual([]);
    expect(find('bench swimming')).toEqual([]);
    expect(find('!')).toEqual([]);
  });
});

describe('filters', () => {
  test('a muscle group includes all of its muscles', () => {
    const muscles = new Set(find('', { group: 'arms' }).map((exercise) => exercise.muscle));
    expect(muscles).toEqual(new Set(['biceps', 'triceps', 'forearms']));
  });

  test('group, equipment and search work together', () => {
    const result = find('curl', { group: 'arms', equipment: 'cable' });
    expect(result.length).toBeGreaterThan(0);
    for (const exercise of result) {
      expect(exercise).toMatchObject({ equipment: 'cable' });
      expect(exercise.name).toMatch(/curl/i);
    }
  });

  test('"machine" does not include the Smith machine', () => {
    const names = find('', { equipment: 'machine' }).map((exercise) => exercise.name);
    expect(names.some((name) => name.includes('Smith'))).toBe(false);
  });
});
