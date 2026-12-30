import { addDays, type Day } from '@/lib/date';
import {
  getStreak,
  getWeekDays,
  goalOfFirstWeek,
  goalOfWeek,
  needsComeback,
  restDaysOn,
  type Schedule,
} from '@/lib/streak';

// Monday 7 December 2026. The plan: train on Monday, Wednesday and Friday.
const MONDAY = '2026-12-07';
const PLAN: Schedule = [{ from: MONDAY, restDays: [1, 3, 5, 6] }];

/** Days after that Monday: 0 = Monday, 7 = the Monday after it */
const at = (index: number): Day => addDays(MONDAY, index);
const on = (...indexes: number[]) => new Set(indexes.map(at));
const streakOn = (today: number, trained: number[], schedule = PLAN) =>
  getStreak(schedule, on(...trained), at(today));

describe('days on plan', () => {
  it('starts with a workout and counts rest days', () => {
    expect(streakOn(0, []).current).toBe(0);
    expect(streakOn(0, [0]).current).toBe(1);
    expect(streakOn(1, [0]).current).toBe(2);
    expect(streakOn(2, [0, 2]).current).toBe(3);
  });

  it('does not start by resting', () => {
    const { current, days } = streakOn(1, []);
    expect(current).toBe(0);
    expect(days.get(at(1))).toBe('rest');
  });

  it("waits for today's workout, without counting or breaking", () => {
    const { current, open, days } = streakOn(2, [0]);
    expect(current).toBe(2);
    expect(open).toBeNull();
    expect(days.has(at(2))).toBe(false);
  });

  it('also counts a workout on a rest day', () => {
    expect(streakOn(1, [0, 1]).current).toBe(2);
    expect(streakOn(1, [1]).current).toBe(1);
  });

  it('counts nothing without a plan', () => {
    expect(streakOn(3, [0, 1, 2], []).current).toBe(0);
    expect(streakOn(3, [0, 1, 2], [{ from: at(0), restDays: null }]).current).toBe(0);
  });

  it('ignores workouts from before the first plan', () => {
    const schedule = [{ from: at(2), restDays: [1, 3, 5, 6] }];
    expect(streakOn(1, [0], schedule).current).toBe(0);
    expect(streakOn(3, [0, 2], schedule).current).toBe(2);
  });

  it('needs at least 2 workout days a week', () => {
    const lazy = [{ from: at(0), restDays: [1, 2, 3, 4, 5, 6] }];
    expect(restDaysOn(lazy, at(0))).toBeNull();
    expect(streakOn(20, [0, 7, 14], lazy).current).toBe(0);

    const twoDays = [{ from: at(0), restDays: [1, 2, 4, 5, 6] }];
    expect(streakOn(3, [0, 3], twoDays).current).toBe(4);
  });
});

describe('swap day', () => {
  it('keeps a missed workout open until the next rest day', () => {
    // Wednesday was missed. Thursday is the day to make up for it.
    const { current, open, days } = streakOn(3, [0]);
    expect(current).toBe(2);
    expect(open).toEqual({ missed: at(2), catchUp: at(3) });
    expect(days.get(at(2))).toBe('open');
  });

  it('counts both days after the swap', () => {
    const { current, open, days } = streakOn(3, [0, 3]);
    expect(current).toBe(4);
    expect(open).toBeNull();
    expect(days.get(at(2))).toBe('made up');
  });

  it('ends the streak on the missed day if that rest day passes too', () => {
    const { current, best, days } = streakOn(4, [0]);
    expect(current).toBe(0);
    expect(best).toBe(2);
    expect(days.get(at(2))).toBe('missed');
  });

  it('starts again with the next workout', () => {
    expect(streakOn(4, [0, 4]).current).toBe(1);
    expect(streakOn(6, [0, 4]).current).toBe(3);
  });

  it('does not take a workout before the missed day as a swap', () => {
    // Tuesday was a rest day with a workout. Wednesday still wants its own.
    const { current, open } = streakOn(3, [0, 1]);
    expect(current).toBe(2);
    expect(open?.missed).toBe(at(2));
  });

  it('may lie in the next week', () => {
    // Train from Tuesday to Sunday, rest on Monday. Sunday was missed.
    const schedule = [{ from: at(0), restDays: [0] }];
    const week = [1, 2, 3, 4, 5];
    expect(streakOn(7, week, schedule).open).toEqual({ missed: at(6), catchUp: at(7) });
    const { current, freezes } = streakOn(7, [...week, 7], schedule);
    expect(current).toBe(7);
    // Now the first week is complete after all.
    expect(freezes).toBe(1);
  });

  it('makes up for one workout on each rest day', () => {
    // Train from Monday to Friday. Tuesday and Thursday were missed.
    const schedule = [{ from: at(0), restDays: [5, 6] }];
    expect(streakOn(5, [0, 2, 4], schedule).open).toEqual({ missed: at(1), catchUp: at(5) });
    expect(streakOn(5, [0, 2, 4, 5], schedule).open).toEqual({ missed: at(3), catchUp: at(6) });
    expect(streakOn(6, [0, 2, 4, 5, 6], schedule)).toMatchObject({ current: 7, open: null });
  });

  it('can be any of the rest days in a row, but not later', () => {
    const schedule = [{ from: at(0), restDays: [5, 6] }];
    // Friday was missed, and nothing happened on Saturday. Sunday is just as good.
    const week = [0, 1, 2, 3];
    expect(streakOn(6, week, schedule).open).toEqual({ missed: at(4), catchUp: at(6) });
    expect(streakOn(6, [...week, 6], schedule).current).toBe(7);
    expect(streakOn(7, week, schedule)).toMatchObject({ current: 0, best: 5, open: null });
  });

  it('goes on with what came after the miss if the streak ends', () => {
    const schedule = [{ from: at(0), restDays: [5, 6] }];
    // Tuesday was missed and the weekend wasn't used. Wednesday to Sunday are a new streak.
    const { current, best, days } = streakOn(7, [0, 2, 3, 4], schedule);
    expect(days.get(at(1))).toBe('missed');
    expect(current).toBe(5);
    expect(best).toBe(5);
  });

  it('ends the streak as soon as there are more missed workouts than rest days', () => {
    // Rest only on Sunday. Tuesday and Thursday were missed: Sunday can make up for one of them.
    const schedule = [{ from: at(0), restDays: [6] }];
    expect(streakOn(3, [0, 2], schedule)).toMatchObject({ current: 2, open: { missed: at(1) } });
    const { current, open, days } = streakOn(4, [0, 2], schedule);
    expect(days.get(at(1))).toBe('missed');
    // Wednesday started a new streak, and that one can still be kept on Sunday.
    expect(current).toBe(1);
    expect(open).toEqual({ missed: at(3), catchUp: at(6) });
  });

  it('forgets a second miss if no workout came between them', () => {
    const schedule = [{ from: at(0), restDays: [5, 6] }];
    // Tuesday to Friday were missed.
    const { current, open, days } = streakOn(6, [0], schedule);
    expect(current).toBe(0);
    expect(open).toBeNull();
    expect(days.get(at(4))).toBe('missed');
  });
});

describe('freezes', () => {
  const fullWeek = [0, 2, 4];

  it('earns one for each full week, at most 2', () => {
    expect(streakOn(5, fullWeek).freezes).toBe(0);
    expect(streakOn(6, fullWeek).freezes).toBe(1);
    expect(streakOn(13, [...fullWeek, 7, 9, 11]).freezes).toBe(2);
    expect(streakOn(20, [...fullWeek, 7, 9, 11, 14, 16, 18]).freezes).toBe(2);
  });

  it('earns none for a week that started halfway', () => {
    const schedule = [{ from: at(2), restDays: [1, 3, 5, 6] }];
    expect(streakOn(6, [2, 4], schedule).freezes).toBe(0);
  });

  it('is used by itself, and the frozen day adds nothing', () => {
    // Second week: Wednesday was missed, and Thursday wasn't used either.
    const before = streakOn(8, [...fullWeek, 7]);
    expect(before).toMatchObject({ current: 9, freezes: 1 });

    const after = streakOn(11, [...fullWeek, 7]);
    expect(after.days.get(at(9))).toBe('frozen');
    // Thursday was a rest day, so that one counts.
    expect(after).toMatchObject({ current: 10, freezes: 0 });
  });

  it('is not used while you can still make up for it', () => {
    expect(streakOn(10, [...fullWeek, 7])).toMatchObject({ current: 9, freezes: 1 });
  });

  it('covers what the rest day can not', () => {
    // Rest only on Sunday, with one freeze. In the second week, Tuesday and Thursday were missed.
    const schedule = [{ from: at(0), restDays: [6] }];
    const trained = [0, 1, 2, 3, 4, 5, 7, 9, 11, 12];
    expect(streakOn(13, trained, schedule)).toMatchObject({
      current: 11,
      freezes: 1,
      open: { missed: at(8), catchUp: at(13) },
    });
    const { days, ...after } = streakOn(13, [...trained, 13], schedule);
    expect(after).toMatchObject({ current: 13, freezes: 0, open: null });
    expect([days.get(at(8)), days.get(at(10))]).toEqual(['made up', 'frozen']);
  });

  it('does not keep a streak alive for weeks', () => {
    // Rest only on Sunday. Two full weeks, then Monday to Thursday, and then nothing any more.
    const schedule = [{ from: at(0), restDays: [6] }];
    const trained = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17];
    // Friday and Saturday took both freezes.
    expect(streakOn(21, trained, schedule)).toMatchObject({ current: 19, freezes: 0 });
    // One missed Monday can wait for Sunday. With Tuesday too, it is over.
    expect(streakOn(22, trained, schedule).current).toBe(19);
    expect(streakOn(23, trained, schedule)).toMatchObject({ current: 0, best: 19 });
  });

  it('gives no new one for a week with a frozen day', () => {
    expect(streakOn(13, [...fullWeek, 7, 11]).freezes).toBe(0);
  });

  it('runs out after a longer break, and the best streak stays', () => {
    const { current, best, freezes } = streakOn(21, [...fullWeek, 7, 9, 11]);
    expect(freezes).toBe(0);
    expect(current).toBe(0);
    // 14 days, then the rest days after both frozen workouts. Friday was missed too, but Saturday
    // still counted, because a workout on Sunday could have saved it.
    expect(best).toBe(17);
  });
});

describe('changing the plan', () => {
  it('counts from the day it starts', () => {
    // From the second week on: train on Tuesday and Thursday.
    const schedule = [...PLAN, { from: at(7), restDays: [0, 2, 4, 5, 6] }];
    expect(streakOn(8, [0, 2, 4, 8], schedule).current).toBe(9);
    expect(goalOfWeek(schedule, at(3))).toBe(3);
    expect(goalOfWeek(schedule, at(8))).toBe(2);
  });

  it('waits while you have no plan', () => {
    const schedule = [...PLAN, { from: at(3), restDays: null }, { from: at(9), restDays: [1] }];
    expect(streakOn(8, [0, 2], schedule).current).toBe(3);
    expect(streakOn(9, [0, 2, 9], schedule).current).toBe(4);
  });
});

describe('the week', () => {
  const statesOn = (today: number, trained: number[], schedule = PLAN) =>
    getWeekDays(streakOn(today, trained, schedule), schedule, on(...trained), at(today)).map(
      ({ state }) => state,
    );

  it('shows what happened and what is still to come', () => {
    expect(statesOn(2, [0])).toEqual([
      'trained',
      'rest',
      'planned',
      'rest',
      'planned',
      'rest',
      'rest',
    ]);
  });

  it('asks for a workout on a catch-up day', () => {
    expect(statesOn(3, [0]).slice(2, 4)).toEqual(['open', 'planned']);
    expect(statesOn(3, [0, 3]).slice(2, 4)).toEqual(['made up', 'trained']);
  });

  it('shows workouts from before the plan', () => {
    const schedule = [{ from: at(3), restDays: [1, 3, 5, 6] }];
    expect(statesOn(3, [1], schedule).slice(0, 5)).toEqual([
      'free',
      'trained',
      'free',
      'rest',
      'planned',
    ]);
  });

  it('has a goal: the workout days of the plan', () => {
    expect(goalOfWeek(PLAN, at(0))).toBe(3);
    // The first plan, picked on Wednesday, counts for this week.
    expect(goalOfWeek([{ from: at(2), restDays: [6] }], at(0))).toBe(6);
    expect(goalOfWeek([], at(0))).toBeNull();
  });
});

describe('needsComeback', () => {
  const comebackOn = (today: number, trained: number[], schedule = PLAN) =>
    needsComeback(
      streakOn(today, trained, schedule),
      trained.length > 0 ? at(Math.max(...trained)) : null,
      at(today),
    );

  it('is not for people who are on plan or never trained', () => {
    expect(comebackOn(0, [])).toBe(false);
    expect(comebackOn(9, [])).toBe(false);
    expect(comebackOn(2, [0])).toBe(false);
  });

  it('comes after 3 days without a workout, if one of them was missed', () => {
    // Two full weeks give two freezes, so the streak goes on.
    const twoWeeks = [0, 2, 4, 7, 9, 11, 14];
    // The last workout was on Monday, and Wednesday was missed. On Thursday you can catch up.
    expect(comebackOn(17, twoWeeks)).toBe(false);
    expect(comebackOn(18, twoWeeks)).toBe(true);
    expect(streakOn(18, twoWeeks).current).toBeGreaterThan(0);
  });

  it('comes sooner if the streak ended', () => {
    // Rest on Wednesday and Sunday. Tuesday was missed, and Wednesday wasn't used.
    const schedule = [{ from: at(0), restDays: [2, 6] }];
    expect(comebackOn(2, [0], schedule)).toBe(false);
    expect(comebackOn(3, [0], schedule)).toBe(true);
  });

  it('comes whenever the streak ended', () => {
    const plans = [[1, 3, 5, 6], [6], [0, 5, 6], [2, 4]];
    for (const restDays of plans) {
      for (let today = 0; today < 21; today++) {
        for (const trained of [[0], [0, 1], [0, 2, 4], [0, 1, 2, 3, 4, 5]]) {
          const done = trained.filter((day) => day <= today);
          const schedule = [{ from: at(0), restDays }];
          const ended = streakOn(today, done, schedule).current === 0;
          if (ended) expect(comebackOn(today, done, schedule)).toBe(true);
        }
      }
    }
  });

  it('does not come if the days off were planned', () => {
    // Train on Monday and Friday: 4 days between them.
    const schedule = [{ from: at(0), restDays: [1, 2, 3, 5, 6] }];
    expect(comebackOn(4, [0], schedule)).toBe(false);
  });

  it('is over once you trained again', () => {
    expect(comebackOn(11, [0, 11])).toBe(false);
  });

  it('does not come with your first plan', () => {
    const schedule = [{ from: at(5), restDays: [1, 3, 5, 6] }];
    expect(comebackOn(5, [0], schedule)).toBe(false);
  });
});

describe('goalOfFirstWeek', () => {
  it('counts the workout days that are left', () => {
    expect([0, 1, 2, 3, 4].map((day) => goalOfFirstWeek(PLAN, at(day), 3))).toEqual([3, 2, 2, 1, 1]);
  });

  it('is at least one workout', () => {
    expect(goalOfFirstWeek(PLAN, at(5), 3)).toBe(1);
    expect(goalOfFirstWeek(PLAN, at(6), 3)).toBe(1);
  });

  it('is never more than your goal', () => {
    expect(goalOfFirstWeek(PLAN, at(0), 2)).toBe(2);
  });

  it('counts every day that is left without a plan', () => {
    expect([0, 4, 5, 6].map((day) => goalOfFirstWeek([], at(day), 3))).toEqual([3, 3, 2, 1]);
  });
});
