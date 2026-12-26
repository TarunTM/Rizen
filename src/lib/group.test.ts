import {
  canNudge,
  groupPercent,
  inviteText,
  leaderboard,
  nudgeFrom,
  percentOf,
  toCode,
  yourPlace,
  type Group,
  type Member,
} from '@/lib/group';

const member = (id: string, done: number, goal = 4, more: Partial<Member> = {}): Member => ({
  id,
  name: id,
  done,
  goal,
  trainedToday: false,
  nudgedToday: false,
  ...more,
});

describe('the weekly percent', () => {
  test('is about your own goal, and stops at 100', () => {
    expect(percentOf(member('a', 2, 4))).toBe(50);
    expect(percentOf(member('a', 2, 3))).toBe(67);
    expect(percentOf(member('a', 6, 4))).toBe(100);
    expect(percentOf(member('a', 0, 0))).toBe(0);
  });

  test('of the group is the average', () => {
    expect(groupPercent([member('a', 4), member('b', 1), member('c', 0)])).toBe(42);
    expect(groupPercent([])).toBe(0);
  });
});

describe('the leaderboard', () => {
  test('puts the highest percent first, and equal ones share a place', () => {
    const members = [member('a', 1), member('b', 4), member('c', 3), member('d', 3), member('e', 0)];
    const board = leaderboard({ members, youId: 'a' });
    expect(board.map((row) => [row.member.id, row.place])).toEqual([
      ['b', 1],
      ['c', 2],
      ['d', 2],
      ['a', 4],
      ['e', 5],
    ]);
  });

  test('shows ten, and you below them with your real place', () => {
    const others = Array.from({ length: 14 }, (_, index) => member(`m${index}`, 14 - index, 14));
    const board = leaderboard({ members: [member('you', 0, 14), ...others], youId: 'you' });
    expect(board).toHaveLength(11);
    expect(board.at(-1)).toMatchObject({ place: 15, member: { id: 'you' } });
  });

  test('shows you once if you are in the first ten', () => {
    const members = [member('you', 4), member('b', 1)];
    expect(leaderboard({ members, youId: 'you' })).toHaveLength(2);
  });
});

describe('your place', () => {
  test('is the one on the leaderboard', () => {
    const members = [member('you', 1), member('b', 4), member('c', 2)];
    expect(yourPlace({ members, youId: 'you' })).toBe(3);
  });

  test('is shared with who has the same percent', () => {
    const members = [member('b', 4), member('you', 2), member('c', 2)];
    expect(yourPlace({ members, youId: 'you' })).toBe(2);
  });

  test('stays unsaid before your first workout of the week', () => {
    const members = [member('you', 0), member('b', 4)];
    expect(yourPlace({ members, youId: 'you' })).toBeNull();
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
});

describe('the nudge you got', () => {
  const group = (nudgedBy: string | null, trainedToday = false): Group => ({
    id: 'g',
    name: 'Iron Crew',
    icon: 'flame',
    code: 'K7M2XQ',
    ownerId: 'you',
    youId: 'you',
    members: [member('you', 1, 4, { trainedToday })],
    checkins: [],
    nudgedBy,
  });

  test('can come from any of your groups', () => {
    expect(nudgeFrom([group(null), group('Riya')])).toBe('Riya');
    expect(nudgeFrom([group(null)])).toBeNull();
    expect(nudgeFrom([])).toBeNull();
  });

  test('goes away once you trained', () => {
    expect(nudgeFrom([group('Riya', true)])).toBeNull();
  });
});

describe('the invite', () => {
  test('a code survives spaces, small letters and too much text', () => {
    expect(toCode(' k7m 2xq ')).toBe('K7M2XQ');
    expect(toCode('K7M-2XQ!')).toBe('K7M2XQ');
    expect(toCode('K7M2XQ99')).toBe('K7M2XQ');
  });

  test('says what to do with it', () => {
    expect(inviteText({ name: 'Iron Crew', code: 'K7M2XQ' })).toContain('type K7M2XQ');
  });
});
