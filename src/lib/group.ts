import { daysBetween, type Day } from '@/lib/date';
import { ordinal, plural } from '@/lib/format';

/** What the server tells a group about each other. Never weights, reps, ratings or notes. */
export type Member = {
  id: string;
  name: string;
  /** The animal they picked. Null: not yet. */
  character: string | null;
  /** Workouts per week */
  goal: number;
  /** Workouts since Monday */
  done: number;
  /** Workouts since the 1st of the month */
  doneMonth: number;
  /** Workouts since 1 January */
  doneYear: number;
  trainedToday: boolean;
  nudgedToday: boolean;
};

export type Checkin = {
  /** The id of the workout, which is only unique together with the person */
  id: string;
  userId: string;
  workout: string;
  date: Day;
  minutes: number;
};

export type Group = {
  id: string;
  name: string;
  icon: string;
  code: string;
  ownerId: string;
  youId: string;
  /** Who joined first is on top. */
  members: Member[];
  /** Of this week, the newest first */
  checkins: Checkin[];
  /** Who of this group nudged you today */
  nudgedBy: string | null;
};

// ───────────────────────── The leaderboard ─────────────────────────

export const PERIODS = ['week', 'month', 'year'] as const;
export type Period = (typeof PERIODS)[number];

/** Your weekly goal, for the whole period: 4 a week is 18 in a month of 31 days. */
export function goalFor(goal: number, period: Period, today: Day): number {
  if (period === 'week') return goal;
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const from = period === 'year' ? `${year}-01-01` : `${today.slice(0, 7)}-01`;
  const next =
    period === 'year' || month === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(month + 1).padStart(2, '0')}-01`;
  return Math.max(1, Math.round((goal * daysBetween(from, next)) / 7));
}

const DONE = { week: 'done', month: 'doneMonth', year: 'doneYear' } as const satisfies Record<
  Period,
  keyof Member
>;

/** From 0 to 1. Never above it: the goal is what counts, not doing more than others. */
const shareOf = (done: number, goal: number) => Math.min(1, done / Math.max(goal, 1));

export type Standing = {
  member: Member;
  /** Null without a workout in this period: nobody needs to read that they are last. */
  place: number | null;
  done: number;
  goal: number;
  /** How far they are, from 0 to 1 */
  share: number;
};

type People = Pick<Group, 'members' | 'youId'>;

const SHOWN = 10;

function rank({ members }: People, period: Period, today: Day): Standing[] {
  const sorted = members
    .map((member) => {
      const done = member[DONE[period]];
      const goal = goalFor(member.goal, period, today);
      return { member, done, goal, share: shareOf(done, goal) };
    })
    .sort((a, b) => b.share - a.share);
  return sorted.map((one) => ({
    ...one,
    // Who is equally far shares a place.
    place: one.share > 0 ? sorted.findIndex(({ share }) => share === one.share) + 1 : null,
  }));
}

/** The first ten, and you after them if you are further down. */
export function leaderboard(group: People, period: Period, today: Day): Standing[] {
  return rank(group, period, today).filter(
    ({ member }, index) => index < SHOWN || member.id === group.youId,
  );
}

/** Your place this week. Null before your first workout, and as long as you are alone. */
export function yourPlace(group: People, today: Day): number | null {
  if (group.members.length < 2) return null;
  return rank(group, 'week', today).find(({ member }) => member.id === group.youId)?.place ?? null;
}

/** Further away than this, a number of workouts doesn't help anybody. */
const IN_REACH = 10;

/** One line about you. It says what comes next, never that you are behind. */
export function describeYou(group: People, period: Period, today: Day): string {
  const all = rank(group, period, today);
  const you = all.find(({ member }) => member.id === group.youId);
  if (!you || all.length === 1) return 'Invite a friend and climb together.';
  if (all.every(({ share }) => share === 0)) return `A fresh ${period}. Who goes first?`;
  if (you.place === null) return 'Your first workout puts you on the board.';

  const names = shortNames(group.members);
  const start = `You’re ${ordinal(you.place)}`;
  if (you.place === 1) {
    const equal = all.filter((one) => one.place === 1 && one !== you);
    if (equal.length === 0) return `${start} this ${period}.`;
    const others = equal.length > 1 ? ` and ${plural(equal.length - 1, 'other')}` : '';
    return `${start}, together with ${names.get(equal[0]!.member.id)}${others}.`;
  }

  const next = all.filter(({ share }) => share > you.share).at(-1)!;
  // A tiny bit less, or 0.7 × 10 could count as more than 7.
  const missing = Math.ceil(next.share * you.goal - 1e-9) - you.done;
  if (missing > IN_REACH) return `${start} this ${period}.`;
  return `${start}. ${plural(missing, 'workout')} to catch up with ${names.get(next.member.id)}.`;
}

// ───────────────────────── People ─────────────────────────

/** First names, because there is little room. Two called Rahul become "Rahul S." and "Rahul K." */
export function shortNames(members: Pick<Member, 'id' | 'name'>[]): Map<string, string> {
  const words = members.map(({ id, name }) => ({ id, name, parts: name.trim().split(/\s+/) }));
  return new Map(
    words.map(({ id, name, parts }) => {
      const first = parts[0]!;
      const twice = words.some((other) => other.id !== id && other.parts[0] === first);
      if (!twice || parts.length === 1) return [id, first || name];
      return [id, `${first} ${Array.from(parts.at(-1)!)[0]}.`];
    }),
  );
}

/** Who trained today comes first, and you before the others. */
export function peopleToday({ members, youId }: People): Member[] {
  const order = ({ id, trainedToday }: Member) => (trainedToday ? 0 : 2) + (id === youId ? 0 : 1);
  return [...members].sort((a, b) => order(a) - order(b));
}

/**
 * Everybody on one line, as far as there is room: who trained today first, you at the end. `more`
 * is how many don't fit, and takes a place itself.
 */
export function membersInRow(
  { members, youId }: People,
  room: number,
): { others: Member[]; more: number; you: Member | undefined } {
  const you = members.find(({ id }) => id === youId);
  const others = peopleToday({ members, youId }).filter((member) => member !== you);
  const left = room - (you ? 1 : 0);
  if (others.length <= left) return { others, more: 0, you };
  const shown = Math.max(left - 1, 0);
  return { others: others.slice(0, shown), more: others.length - shown, you };
}

/** The ones with these letters in their name, big or small. Without any letters: all of them. */
export function searchGroups<T extends { name: string }>(groups: T[], text: string): T[] {
  const wanted = text.trim().toLowerCase();
  return groups.filter(({ name }) => name.toLowerCase().includes(wanted));
}

export const countTrained = (members: Member[]): number =>
  members.filter(({ trainedToday }) => trainedToday).length;

/** Who nudged you today. Null once you trained: then it has done its work. */
export function nudgeFrom({ members, youId, nudgedBy }: Group): string | null {
  const trained = members.some(({ id, trainedToday }) => id === youId && trainedToday);
  return trained ? null : nudgedBy;
}

/** Who trained today or reached the goal doesn't need one, and one a day is enough. */
export const canNudge = (member: Member, youId: string): boolean =>
  member.id !== youId &&
  !member.trainedToday &&
  !member.nudgedToday &&
  shareOf(member.done, member.goal) < 1;

// ───────────────────────── The invite ─────────────────────────

export const CODE_LENGTH = 6;

/** What somebody typed or pasted, as a code: "k7m 2xq" becomes "K7M2XQ". */
export const toCode = (text: string): string =>
  text
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, CODE_LENGTH);
