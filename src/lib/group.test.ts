import {
  canNudge,
  countTrained,
  describeYou,
  goalFor,
  leaderboard,
  membersInRow,
  nudgeFrom,
  peopleToday,
  searchGroups,
  shortNames,
  toCode,
  yourPlace,
  type Group,
  type Member,
} from '@/lib/group';

/** A Wednesday */
const TODAY = '2026-12-30';

const member = (id: string, done: number, goal = 4, more: Partial<Member> = {}): Member => ({
  id,
  name: id,
  character: null,
  done,
  doneMonth: done,
  doneYear: done,
  goal,
  trainedToday: false,
  nudgedToday: false,
  ...more,
});

describe('the goal of a period', () => {
  test('is your own one in a week', () => {
    expect(goalFor(4, 'week', TODAY)).toBe(4);
  });

  test('follows the length of the month', () => {
    expect(goalFor(4, 'month', TODAY)).toBe(18);
    expect(goalFor(4, 'month', '2026-02-10')).toBe(16);
    expect(goalFor(4, 'month', '2028-02-10')).toBe(17);
    expect(goalFor(1, 'month', '2026-11-30')).toBe(4);
  });

  test('is a bit more than 52 weeks in a year', () => {
    expect(goalFor(4, 'year', TODAY)).toBe(209);
    expect(goalFor(7, 'year', '2028-01-01')).toBe(366);
  });
});

describe('the leaderboard', () => {
  const order = (members: Member[], youId = 'a') =>
    leaderboard({ members, youId }, 'week', TODAY).map((row) => [row.member.id, row.place]);

  test('puts who is closest to the own goal first, and equal ones share a place', () => {
    const members = [member('a', 1), member('b', 4), member('c', 3), member('d', 6, 8), member('e', 2)];
    expect(order(members)).toEqual([
      ['b', 1],
      ['c', 2],
      ['d', 2],
      ['e', 4],
      ['a', 5],
    ]);
  });

  test('is about your own goal: more than that brings nothing', () => {
    expect(order([member('a', 3, 3), member('b', 6, 5)])).toEqual([
      ['a', 1],
      ['b', 1],
    ]);
  });

  test('gives no place to who has not trained yet', () => {
    expect(order([member('a', 0), member('b', 1), member('c', 0)])).toEqual([
      ['b', 1],
      ['a', null],
      ['c', null],
    ]);
  });

  test('has its own numbers for the month and the year', () => {
    const members = [
      member('a', 4, 4, { doneMonth: 9, doneYear: 50 }),
      member('b', 1, 4, { doneMonth: 12, doneYear: 49 }),
    ];
    const group = { members, youId: 'a' };
    expect(leaderboard(group, 'month', TODAY)[0]).toMatchObject({
      member: { id: 'b' },
      done: 12,
      goal: 18,
    });
    // One workout more counts, also where both are 24%.
    expect(leaderboard(group, 'year', TODAY)[0]).toMatchObject({ member: { id: 'a' }, done: 50 });
  });

  test('shows ten, and you after them with your real place', () => {
    const others = Array.from({ length: 14 }, (_, index) => member(`m${index}`, 14 - index, 14));
    const members = [member('you', 1, 28), ...others];
    const board = leaderboard({ members, youId: 'you' }, 'week', TODAY);
    expect(board).toHaveLength(11);
    expect(board.at(-1)).toMatchObject({ place: 15, member: { id: 'you' } });
  });

  test('shows you once if you are in the first ten', () => {
    expect(order([member('a', 4), member('b', 1)])).toHaveLength(2);
  });
});

describe('your place', () => {
  test('is the one on the leaderboard of this week', () => {
    const members = [member('you', 1), member('b', 4), member('c', 2)];
    expect(yourPlace({ members, youId: 'you' }, TODAY)).toBe(3);
  });

  test('stays unsaid before your first workout of the week', () => {
    const members = [member('you', 0), member('b', 4)];
    expect(yourPlace({ members, youId: 'you' }, TODAY)).toBeNull();
  });

  test('says nothing as long as you are alone', () => {
    expect(yourPlace({ members: [member('you', 3)], youId: 'you' }, TODAY)).toBeNull();
  });
});

describe('the line about you', () => {
  const line = (members: Member[], period: 'week' | 'month' | 'year' = 'week') =>
    describeYou({ members, youId: 'you' }, period, TODAY);

  test('names who is next, and what it takes', () => {
    expect(line([member('you', 1), member('Kabir Singh', 2), member('Aman', 4)])).toBe(
      'You’re 3rd. 1 workout to catch up with Kabir.',
    );
    expect(line([member('you', 1, 4), member('Aman', 5, 5)])).toBe(
      'You’re 2nd. 3 workouts to catch up with Aman.',
    );
  });

  test('counts in your own goal, and does not trip over 0.7 × 10', () => {
    expect(line([member('you', 1, 6), member('Aman', 1, 2)])).toBe(
      'You’re 2nd. 2 workouts to catch up with Aman.',
    );
    expect(
      describeYou(
        { members: [member('you', 5, 10), member('Aman', 7, 10)], youId: 'you' },
        'week',
        TODAY,
      ),
    ).toBe('You’re 2nd. 2 workouts to catch up with Aman.');
  });

  test('is glad with you when you are first', () => {
    expect(line([member('you', 3), member('Aman', 1)])).toBe('You’re 1st this week.');
    expect(line([member('you', 4), member('Aman', 4), member('Riya', 0)])).toBe(
      'You’re 1st, together with Aman.',
    );
    expect(line([member('you', 4), member('Aman', 4), member('Riya', 4)])).toBe(
      'You’re 1st, together with Aman and 1 other.',
    );
  });

  test('never says that you are last', () => {
    expect(line([member('you', 0), member('Aman', 4)])).toBe(
      'Your first workout puts you on the board.',
    );
    expect(line([member('you', 0), member('Aman', 0)], 'month')).toBe(
      'A fresh month. Who goes first?',
    );
  });

  test('leaves out a number that is too big to help', () => {
    const members = [
      member('you', 1, 4, { doneYear: 20 }),
      member('Aman', 1, 4, { doneYear: 150 }),
    ];
    expect(line(members, 'year')).toBe('You’re 2nd this year.');
  });

  test('asks for company when you are alone', () => {
    expect(line([member('you', 2)])).toBe('Invite a friend and climb together.');
  });
});

describe('names', () => {
  test('are short, and stay different', () => {
    const people = [
      { id: '1', name: 'Rahul Sharma' },
      { id: '2', name: ' Rahul  Kumar Khan ' },
      { id: '3', name: 'Riya Kapoor' },
      { id: '4', name: 'Rahul' },
    ];
    expect([...shortNames(people).values()]).toEqual(['Rahul S.', 'Rahul K.', 'Riya', 'Rahul']);
  });
});

describe('today', () => {
  const members = [
    member('a', 1),
    member('b', 1, 4, { trainedToday: true }),
    member('you', 1),
    member('c', 1, 4, { trainedToday: true }),
  ];

  test('starts with who trained, and with you before the others', () => {
    const ids = (youId: string) => peopleToday({ members, youId }).map(({ id }) => id);
    expect(ids('you')).toEqual(['b', 'c', 'you', 'a']);
    expect(ids('c')).toEqual(['c', 'b', 'a', 'you']);
  });

  test('fits everybody on one line, with you at the end', () => {
    const row = (room: number, youId = 'you') => {
      const { others, more, you } = membersInRow({ members, youId }, room);
      return [...others.map(({ id }) => id), more, you?.id];
    };
    expect(row(4)).toEqual(['b', 'c', 'a', 0, 'you']);
    // The number of the others takes a place too.
    expect(row(3)).toEqual(['b', 2, 'you']);
    expect(row(1)).toEqual([3, 'you']);
    expect(row(4, 'gone')).toEqual(['b', 'c', 'a', 'you', 0, undefined]);
  });

  test('counts who trained', () => {
    expect(countTrained(members)).toBe(2);
  });
});

describe('searching your groups', () => {
  const groups = [{ name: 'Iron Crew' }, { name: 'Office Lifters' }];

  test('looks at any part of the name, big or small', () => {
    expect(searchGroups(groups, ' LIFT ')).toEqual([groups[1]]);
    expect(searchGroups(groups, 'r')).toEqual(groups);
    expect(searchGroups(groups, 'gym')).toEqual([]);
  });

  test('shows all of them without a word', () => {
    expect(searchGroups(groups, '  ')).toEqual(groups);
  });
});

describe('a nudge', () => {
  test('is for somebody else who still has something to do', () => {
    expect(canNudge(member('b', 1), 'you')).toBe(true);
    expect(canNudge(member('you', 1), 'you')).toBe(false);
  });

  test('is not for who trained today, was nudged today or reached the goal', () => {
    expect(canNudge(member('b', 1, 4, { trainedToday: true }), 'you')).toBe(false);
    expect(canNudge(member('b', 1, 4, { nudgedToday: true }), 'you')).toBe(false);
    expect(canNudge(member('b', 4), 'you')).toBe(false);
  });

  test('that you got goes away once you trained', () => {
    const group = (trainedToday: boolean): Group => ({
      id: 'g',
      name: 'Iron Crew',
      icon: 'flame',
      code: 'K7M2XQ',
      ownerId: 'you',
      youId: 'you',
      members: [member('you', 1, 4, { trainedToday })],
      checkins: [],
      nudgedBy: 'Riya',
    });
    expect(nudgeFrom(group(false))).toBe('Riya');
    expect(nudgeFrom(group(true))).toBeNull();
  });
});

test('a code survives spaces, small letters and too much text', () => {
  expect(toCode(' k7m 2xq ')).toBe('K7M2XQ');
  expect(toCode('K7M-2XQ!')).toBe('K7M2XQ');
  expect(toCode('K7M2XQ99')).toBe('K7M2XQ');
});
