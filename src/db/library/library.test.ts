import { DRAWINGS } from '@/db/library/drawings';
import { EXERCISES } from '@/db/library/exercises';
import { STARTER_PLANS } from '@/db/library/starterPlans';
import { WEEKDAYS } from '@/lib/week';

const { readdirSync } = jest.requireActual('fs');

const exerciseIds = EXERCISES.map((exercise) => exercise.id);

function repeated(values: string[]) {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

describe('exercises', () => {
  test('have an id and a name of their own', () => {
    expect(repeated(exerciseIds)).toEqual([]);
    expect(repeated(EXERCISES.map((exercise) => exercise.name.toLowerCase()))).toEqual([]);
  });

  test('have ids that work as file names and links', () => {
    expect(exerciseIds.filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))).toEqual([]);
  });

  test('have two or three cues, each a full sentence', () => {
    const wrong = EXERCISES.filter(
      ({ cues }) => cues.length < 2 || cues.length > 3 || !cues.every((cue) => /^[A-Z].*\.$/.test(cue)),
    );
    expect(wrong.map((exercise) => exercise.id)).toEqual([]);
  });
});

describe('drawings', () => {
  test('all belong to an exercise', () => {
    expect(Object.keys(DRAWINGS).filter((id) => !exerciseIds.includes(id))).toEqual([]);
  });

  test.each(['tiles', 'pictures'])('every file in assets/exercises/%s is in the list', (folder) => {
    const files: string[] = readdirSync(`assets/exercises/${folder}`);
    const pictures = files.filter((name) => name.endsWith('.png')).map((name) => name.slice(0, -4));
    expect(pictures.sort()).toEqual(Object.keys(DRAWINGS).sort());
  });
});

describe('starter plans', () => {
  test('are the four from the PRD', () => {
    expect(STARTER_PLANS.map((plan) => [plan.name, plan.days.length])).toEqual([
      ['Beginner Full Body', 2],
      ['Full Body', 3],
      ['Upper / Lower', 4],
      ['Push Pull Legs', 6],
    ]);
  });

  test.each(STARTER_PLANS)('$name fits in a week and only uses exercises we have', (plan) => {
    expect(plan.days.length + plan.restDays.length).toBe(WEEKDAYS.length);

    for (const day of plan.days) {
      const ids = day.exercises.map((exercise) => exercise.id);
      expect(ids.filter((id) => !exerciseIds.includes(id))).toEqual([]);
      expect(repeated(ids)).toEqual([]);
    }
  });
});
