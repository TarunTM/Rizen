import {
  countNew,
  NO_MARKS,
  stillWaiting,
  toBatch,
  toUuid,
  type Situation,
  type Waiting,
} from '@/lib/statistics';

const at = (time: string) => Date.parse(time);

const situation: Situation = {
  now: at('2026-12-30T18:30:00Z'),
  today: '2026-12-30',
  signedUpAt: at('2026-12-29T09:00:00Z'),
  breakAfter: null,
  workouts: [],
};
const firstWorkout = {
  endedAt: at('2026-12-30T18:29:00Z'),
  number: 1,
  planned: true,
  comeback: false,
  goalReached: false,
};

const names = (result: ReturnType<typeof countNew>) => result.counted.map(({ event }) => event);

describe('countNew', () => {
  test('starts with the day you signed up', () => {
    const { counted } = countNew({ ...situation, workouts: [firstWorkout] }, NO_MARKS);
    expect(counted).toEqual([
      { event: 'signed_up', at: situation.signedUpAt },
      {
        event: 'workout_finished',
        at: firstWorkout.endedAt,
        properties: { number: 1, planned: true, comeback: false, goal_reached: false },
      },
      { event: 'app_opened', at: situation.now },
    ]);
  });

  test('counts nothing twice', () => {
    const { marks } = countNew({ ...situation, workouts: [firstWorkout] }, NO_MARKS);
    expect(marks.workoutsUntil).toBe(firstWorkout.endedAt);
    expect(countNew(situation, marks)).toEqual({ counted: [], marks });
  });

  test('counts one opening a day', () => {
    const { marks } = countNew(situation, NO_MARKS);
    expect(names(countNew({ ...situation, today: '2026-12-31' }, marks))).toEqual(['app_opened']);
  });

  test('counts the Comeback card once for every break', () => {
    const back = { ...situation, breakAfter: '2026-12-20' };
    const first = countNew(back, countNew(situation, NO_MARKS).marks);
    expect(names(first)).toEqual(['comeback_shown']);
    const nextDay = countNew({ ...back, today: '2026-12-31' }, first.marks);
    expect(names(nextDay)).toEqual(['app_opened']);
    // You trained, so the card is gone. Then you missed again.
    const trained = countNew({ ...situation, today: '2026-12-31' }, nextDay.marks);
    const again = countNew(
      { ...situation, today: '2026-12-31', breakAfter: '2026-12-31' },
      trained.marks,
    );
    expect(names(again)).toEqual(['comeback_shown']);
  });

  test('waits with the sign-up until it knows when that was', () => {
    const unknown = countNew({ ...situation, signedUpAt: null }, NO_MARKS);
    expect(names(unknown)).toEqual(['app_opened']);
    expect(names(countNew(situation, unknown.marks))).toEqual(['signed_up']);
  });
});

test('makes ids that sort by time and that PostHog accepts', () => {
  const random = '0123456789abcdef0123456789abcdef';
  const id = toUuid(at('2026-12-30T18:30:00Z'), random);
  expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(Number.parseInt(id.replaceAll('-', '').slice(0, 12), 16)).toBe(
    at('2026-12-30T18:30:00Z'),
  );
  expect(toUuid(at('2026-12-30T18:30:01Z'), random) > id).toBe(true);
});

const waiting: Waiting[] = [
  { uuid: 'a', event: 'signed_up', at: at('2026-12-29T09:00:00Z') },
  { uuid: 'b', event: 'workout_finished', at: 0, properties: { number: 1 } },
  { uuid: 'c', event: 'app_opened', at: 0 },
];

test('sends when it happened and the id of the phone, without a profile or a place', () => {
  const body = toBatch(waiting.slice(0, 1), 'phone', new Date('2026-12-30T18:30:00Z'));
  expect(body).toEqual({
    created_at: '2026-12-30T18:30:00.000Z',
    batch: [
      {
        uuid: 'a',
        event: 'signed_up',
        distinct_id: 'phone',
        timestamp: '2026-12-29T09:00:00.000Z',
        options: { process_person_profile: false },
        properties: { $geoip_disable: true },
      },
    ],
  });
});

describe('stillWaiting', () => {
  const sent = waiting.slice(0, 2);
  const left = (status: number, results?: Record<string, { result: string }>) =>
    stillWaiting(waiting, sent, status, results).map(({ uuid }) => uuid);

  test('keeps only what PostHog couldn’t save, and what came later', () => {
    const results = { a: { result: 'ok' }, b: { result: 'retry' } };
    expect(left(200, results)).toEqual(['b', 'c']);
    expect(left(200, { a: { result: 'drop' }, b: { result: 'warning' } })).toEqual(['c']);
  });

  test.each([404, 408, 429, 500, 503])('keeps everything after %i', (status) => {
    expect(left(status)).toEqual(['a', 'b', 'c']);
  });

  test.each([400, 401, 402, 413])('gives up on what it refuses with %i', (status) => {
    expect(left(status)).toEqual(['c']);
  });
});
