import { addDays, type Day } from '@/lib/date';
import { planReminders, stepTime } from '@/lib/reminders';
import type { Schedule } from '@/lib/streak';

// Monday 7 December 2026. The plan: train on Monday, Wednesday and Friday.
const MONDAY = '2026-12-07';
const PLAN: Schedule = [{ from: MONDAY, restDays: [1, 3, 5, 6] }];
const at = (index: number): Day => addDays(MONDAY, index);

function plan({
  today,
  hour = 8,
  trained = [],
  schedule = PLAN,
  ...rest
}: {
  today: number;
  hour?: number;
  trained?: number[];
  schedule?: Schedule;
  next?: { name: string; minutes: number; shortMinutes: number };
  reminderTime?: string | null;
  nudges?: boolean;
  training?: boolean;
}) {
  const now = new Date(2026, 11, 7 + today, hour);
  const days = trained.map(at);
  return planReminders({
    now,
    schedule,
    trained: new Set(days),
    lastTrained: days.at(-1) ?? null,
    next: { name: 'Push Day', minutes: 45, shortMinutes: 25 },
    training: false,
    reminderTime: null,
    nudges: true,
    ...rest,
  });
}
/** Days after that Monday */
const daysOf = (reminders: { day: Day }[]) =>
  reminders.map(({ day }) => [...Array(40).keys()].find((index) => at(index) === day));

describe('reminders on workout days', () => {
  const settings = { reminderTime: '18:30', nudges: false };

  it('come at the time you chose, for two weeks', () => {
    const reminders = plan({ today: 0, ...settings });
    expect(daysOf(reminders)).toEqual([0, 2, 4, 7, 9, 11]);
    expect(reminders[0]).toEqual({
      day: MONDAY,
      at: new Date(2026, 11, 7, 18, 30),
      title: 'Push Day today',
      body: 'About 45 min. Ready when you are.',
    });
  });

  it('skip today if you trained, are training, or the time has passed', () => {
    expect(daysOf(plan({ today: 0, trained: [0], ...settings }))[0]).toBe(2);
    expect(daysOf(plan({ today: 0, training: true, ...settings }))[0]).toBe(2);
    expect(daysOf(plan({ today: 0, hour: 19, ...settings }))[0]).toBe(2);
  });

  it('offer the short version after a few days off', () => {
    const [wednesday, friday, monday] = plan({ today: 1, trained: [0], ...settings });
    expect(wednesday?.title).toBe('Push Day today');
    expect(friday).toMatchObject({
      title: 'Let’s get back in',
      body: 'A 25-min version of Push Day is waiting for you.',
    });
    expect(monday?.title).toBe('Let’s get back in');
  });

  it('do not come without a time, or without a plan', () => {
    expect(plan({ today: 0, nudges: false })).toEqual([]);
    expect(plan({ today: 0, schedule: [], ...settings })).toEqual([]);
    expect(plan({ today: 0, schedule: [{ from: MONDAY, restDays: null }], ...settings })).toEqual(
      [],
    );
  });
});

describe('a day without exercises', () => {
  const next = { name: 'Day 2', minutes: 0, shortMinutes: 0 };

  it('gets no minutes in any message', () => {
    const settings = { next, reminderTime: '18:30' };
    expect(plan({ today: 0, ...settings })[0]?.body).toBe('Ready when you are.');
    expect(plan({ today: 1, trained: [0], ...settings })[1]?.title).toBe('Wednesday can still count');
    expect(plan({ today: 4, trained: [0], ...settings })[0]).toMatchObject({
      title: 'Let’s get back in',
      body: 'Day 2 is waiting for you.',
    });
    expect(plan({ today: 0, next })[0]?.body).toBe('Day 2. Start whenever you like.');
  });
});

describe('nudges after a missed workout', () => {
  it('come the day after, with a way to keep the streak', () => {
    // Train from Tuesday to Thursday and on Saturday. Wednesday and Thursday were done.
    const schedule = [{ from: MONDAY, restDays: [0, 4, 6] }];
    const [first] = plan({ today: 5, trained: [1, 2, 3], schedule });
    expect(first).toMatchObject({
      day: at(6),
      title: 'Saturday can still count',
      body: 'Do Push Day today and your streak goes on.',
    });
    expect(first?.at.getHours()).toBe(10);
  });

  it('are at least 3 days apart, and stop after two weeks', () => {
    const days = daysOf(plan({ today: 1, trained: [0] }));
    // Wednesday, Friday and Monday were missed, and so on.
    expect(days).toEqual([3, 8, 12]);
  });

  it('remember the ones from before you opened the app', () => {
    // On Thursday at noon, the nudge of Thursday morning has already come.
    expect(daysOf(plan({ today: 3, hour: 12, trained: [0] }))).toEqual([8, 12, 15]);
    expect(daysOf(plan({ today: 5, trained: [0] }))).toEqual([8, 12, 15]);
  });

  it('invite someone who has not started yet', () => {
    const [first] = plan({ today: 0 });
    expect(first).toMatchObject({ day: at(1), title: 'Your first workout is ready' });
  });

  it('stay away while you are on plan, and if you switch them off', () => {
    // Trained today: only the next missed workouts would bring one.
    expect(daysOf(plan({ today: 4, trained: [0, 2, 4] }))[0]).toBe(8);
    expect(plan({ today: 1, trained: [0], nudges: false })).toEqual([]);
  });

  it('come at your own time if you chose one, but never next to a reminder', () => {
    const reminders = plan({ today: 1, trained: [0], reminderTime: '18:30' });
    expect(new Set(reminders.map(({ day }) => day)).size).toBe(reminders.length);
    // Thursday is a nudge, all others are reminders.
    expect(daysOf(reminders)).toEqual([2, 3, 4, 7, 8, 9, 11, 12, 14]);
    expect(reminders.every(({ at: moment }) => moment.getHours() === 18)).toBe(true);
  });
});

test('never blames you', () => {
  for (let today = 0; today < 21; today++) {
    for (const trained of [[], [0], [0, 2], [0, 2, 4, 7]]) {
      const done = trained.filter((day) => day <= today);
      for (const { title, body } of plan({ today, trained: done, reminderTime: '18:30' })) {
        expect(`${title} ${body}`).not.toMatch(/miss|fail|broke|lost|lazy|forgot/i);
      }
    }
  }
});

test('stepTime goes in quarters and around midnight', () => {
  expect(stepTime('18:00', 1)).toBe('18:15');
  expect(stepTime('18:00', -1)).toBe('17:45');
  expect(stepTime('23:45', 1)).toBe('00:00');
  expect(stepTime('00:00', -1)).toBe('23:45');
});
