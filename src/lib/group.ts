import type { Day } from '@/lib/date';

/** What the server tells a group about each other. Never weights, reps, ratings or notes. */
export type Member = {
  id: string;
  name: string;
  /** Workouts per week */
  goal: number;
  /** Workouts since Monday */
  done: number;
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
  members: Member[];
  /** Of this week, the newest first */
  checkins: Checkin[];
  /** Who of this group nudged you today */
  nudgedBy: string | null;
};

/** Never above 100: the goal is what counts, not doing more than others. */
export const percentOf = ({ done, goal }: Pick<Member, 'done' | 'goal'>): number =>
  Math.min(100, Math.round((done / Math.max(goal, 1)) * 100));

export type Standing = { member: Member; place: number; percent: number };

const SHOWN = 10;

/** The first ten, and you below them if you are further down. The same percent shares a place. */
export function leaderboard({ members, youId }: Pick<Group, 'members' | 'youId'>): Standing[] {
  const sorted = members
    .map((member) => ({ member, percent: percentOf(member) }))
    .sort((a, b) => b.percent - a.percent);
  const all = sorted.map(({ member, percent }) => ({
    member,
    percent,
    place: sorted.findIndex((other) => other.percent === percent) + 1,
  }));
  return all.filter(({ member }, index) => index < SHOWN || member.id === youId);
}

/** Who nudged you today. Null once you trained: then it has done its work. */
export function nudgeFrom(groups: Group[]): string | null {
  const trained = groups.some(({ members, youId }) =>
    members.some(({ id, trainedToday }) => id === youId && trainedToday),
  );
  return trained ? null : (groups.find(({ nudgedBy }) => nudgedBy)?.nudgedBy ?? null);
}

/** Your place this week. Null before your first workout: nobody needs to read that they are last. */
export function yourPlace(group: Pick<Group, 'members' | 'youId'>): number | null {
  const you = leaderboard(group).find(({ member }) => member.id === group.youId);
  return you && you.percent > 0 ? you.place : null;
}

/** How the whole group is doing: the average of everybody's percent */
export function groupPercent(members: Member[]): number {
  if (members.length === 0) return 0;
  return Math.round(members.reduce((sum, member) => sum + percentOf(member), 0) / members.length);
}

/** Who trained today or reached the goal doesn't need one, and one a day is enough. */
export const canNudge = (member: Member, youId: string): boolean =>
  member.id !== youId && !member.trainedToday && !member.nudgedToday && percentOf(member) < 100;

export const CODE_LENGTH = 6;

/** What somebody typed or pasted, as a code: "k7m 2xq" becomes "K7M2XQ". */
export const toCode = (text: string): string =>
  text
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, CODE_LENGTH);

export const inviteText = ({ name, code }: Pick<Group, 'name' | 'code'>): string =>
  `Train with me in "${name}" on Rizen. Open Groups, tap "Join with a code" and type ${code}.`;
