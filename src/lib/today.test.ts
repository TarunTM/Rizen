import type { Day } from '@/lib/date';
import { getStreak, type Schedule } from '@/lib/streak';
import { greeting, nextWorkoutDay, whatToDo } from '@/lib/today';

// 2026-12-07 is a Monday.
const MONDAY = '2026-12-07';
/** Workouts on Monday, Wednesday and Friday */
const THREE_DAYS: Schedule = [{ from: MONDAY, restDays: [1, 3, 5, 6] }];

function look(today: Day, workouts: Day[], schedule = THREE_DAYS, hasPlan = true) {
  const trained = new Set(workouts);
  const streak = getStreak(schedule, trained, today);
  const lastTrained = workouts.at(-1) ?? null;
  return {
    todo: whatToDo({ today, hasPlan, schedule, trained, lastTrained, streak }),
    next: nextWorkoutDay({ today, schedule, streak }),
  };
}

describe('whatToDo', () => {
  test('a workout on a workout day, and nothing more once it is done', () => {
    expect(look(MONDAY, []).todo).toBe('workout');
    expect(look(MONDAY, [MONDAY]).todo).toBe('done');
  });

  test('rest on a rest day', () => {
    expect(look('2026-12-08', [MONDAY]).todo).toBe('rest');
    expect(look('2026-12-08', []).todo).toBe('rest');
  });

  test('without a plan, only a workout you did counts', () => {
    expect(look(MONDAY, [], [], false).todo).toBe('no plan');
    expect(look(MONDAY, [MONDAY], [], false).todo).toBe('done');
  });

  test('on the rest day after a missed workout you can catch up', () => {
    // Trained on Monday and missed Wednesday.
    expect(look('2026-12-10', [MONDAY]).todo).toBe('comeback');
    expect(look('2026-12-10', [MONDAY, '2026-12-09']).todo).toBe('rest');

    // Tuesday to Thursday and Saturday, rest on Monday, Friday and Sunday: 2 days after a workout.
    const other: Schedule = [{ from: MONDAY, restDays: [0, 4, 6] }];
    expect(look('2026-12-11', ['2026-12-08', '2026-12-09'], other).todo).toBe('catch up');
    expect(
      look('2026-12-11', ['2026-12-08', '2026-12-09', '2026-12-11'], other).todo,
    ).toBe('done');
  });

  test('after more than a few days off, a Comeback comes first', () => {
    expect(look('2026-12-18', [MONDAY]).todo).toBe('comeback');
    // Also on a rest day: the sooner, the easier.
    expect(look('2026-12-19', [MONDAY]).todo).toBe('comeback');
    // Not for someone who never started.
    expect(look('2026-12-18', []).todo).toBe('workout');
  });
});

describe('nextWorkoutDay', () => {
  test('skips rest days', () => {
    expect(look(MONDAY, []).next).toBe('2026-12-09');
    expect(look('2026-12-11', []).next).toBe('2026-12-14');
  });

  test('is a rest day if you can catch up then', () => {
    // Missed Monday after a full week: the rest day after it is Tuesday.
    const lastWeek = [MONDAY, '2026-12-09', '2026-12-11'];
    expect(look('2026-12-14', lastWeek).next).toBe('2026-12-16');

    const other: Schedule = [{ from: MONDAY, restDays: [0, 4, 6] }];
    // Missed Wednesday, trained on Thursday: Friday is free to make up for it.
    expect(look('2026-12-10', ['2026-12-08', '2026-12-10'], other).next).toBe('2026-12-11');
    expect(look('2026-12-10', ['2026-12-08', '2026-12-09', '2026-12-10'], other).next).toBe(
      '2026-12-12',
    );
  });

  test('waits for a plan that starts next week', () => {
    const later: Schedule = [
      { from: MONDAY, restDays: null },
      { from: '2026-12-14', restDays: [0, 6] },
    ];
    expect(look(MONDAY, [], later).next).toBe('2026-12-15');
    expect(look(MONDAY, [], [{ from: MONDAY, restDays: null }]).next).toBeNull();
    expect(look(MONDAY, [], []).next).toBeNull();
  });
});

test('greeting', () => {
  const at = (hour: number) => greeting(new Date(2026, 11, 7, hour));
  expect([4, 5, 11].map(at)).toEqual(['Good evening', 'Good morning', 'Good morning']);
  expect([12, 17, 18, 23].map(at)).toEqual([
    'Good afternoon',
    'Good afternoon',
    'Good evening',
    'Good evening',
  ]);
});
