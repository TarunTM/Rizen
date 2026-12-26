import type { GroupServer } from '@/cloud/groupServer';
import { getWorkoutsBetween } from '@/db/history';
import { readWeekGoal } from '@/db/schedule';
import { getUser } from '@/db/user';
import { addDays, mondayOf, toDay, type Day } from '@/lib/date';
import type { Checkin, Group, Member } from '@/lib/group';

/** [name, goal, days since Monday with a workout, trained today] */
const CREW = [
  ['Aman Verma', 5, 4, true],
  ['Riya Kapoor', 4, 2, false],
  ['Kabir Singh', 3, 3, true],
  ['Sara Thomas', 4, 1, false],
  ['Dev Nair', 6, 3, false],
] as const;

const NAMES = ['Push Day', 'Pull Day', 'Leg Day', 'Upper A', 'Full Body A'];

function makeCrew(today: Day) {
  const monday = mondayOf(today);
  const members: Member[] = [];
  const checkins: Checkin[] = [];
  CREW.forEach(([name, goal, wanted, trainedToday], person) => {
    const id = `demo-${person}`;
    const days: Day[] = trainedToday ? [today] : [];
    // On a Monday nobody has trained before today yet.
    for (let day = addDays(today, -1); day >= monday && days.length < wanted; ) {
      days.push(day);
      day = addDays(day, -1);
    }
    members.push({ id, name, goal, done: days.length, trainedToday, nudgedToday: false });
    days.forEach((date, index) =>
      checkins.push({
        id: `${id}-${date}`,
        userId: id,
        workout: NAMES[(person + index) % NAMES.length]!,
        date,
        minutes: 38 + ((person * 7 + index * 5) % 25),
      }),
    );
  });
  return { members, checkins };
}

/** You, as the server would see you */
function makeYou(today: Day) {
  const { done, goal } = readWeekGoal(today);
  const mine = getWorkoutsBetween(mondayOf(today), today).map(
    ({ id, name, date, startedAt, endedAt }): Checkin => ({
      id,
      userId: 'you',
      workout: name,
      date,
      minutes: Math.round((+endedAt! - +startedAt) / 60_000),
    }),
  );
  const member: Member = {
    id: 'you',
    name: getUser().name ?? 'You',
    goal,
    done,
    trainedToday: mine.some(({ date }) => date === today),
    nudgedToday: false,
  };
  return { member, mine };
}

/** Lives in memory: every start of the app brings the crew back. */
let details: Pick<Group, 'name' | 'icon' | 'code'> | null = {
  name: 'Iron Crew',
  icon: 'flame',
  code: 'K7M2XQ',
};
let alone = false;
const removed = new Set<string>();
const nudged = new Set<string>();

/** Plays the server while the demo data is on. */
export const demoGroup: GroupServer = {
  load: async (today) => {
    if (!details) return null;
    const { member, mine } = makeYou(today);
    const crew = alone ? { members: [], checkins: [] } : makeCrew(today);
    const isThere = (id: string) => !removed.has(id);
    return {
      id: 'demo',
      ...details,
      ownerId: 'you',
      youId: 'you',
      members: [
        member,
        ...crew.members
          .filter(({ id }) => isThere(id))
          .map((other) => ({ ...other, nudgedToday: nudged.has(other.id) })),
      ],
      checkins: [...mine, ...crew.checkins.filter(({ userId }) => isThere(userId))].sort((a, b) =>
        b.date.localeCompare(a.date),
      ),
      nudgedBy: null,
    };
  },
  create: async (name, icon) => {
    details = { name, icon, code: 'NEW42K' };
    alone = true;
  },
  join: async (code) => {
    if (code !== 'K7M2XQ') throw { message: 'wrong_code' };
    details = { name: 'Iron Crew', icon: 'flame', code };
    alone = false;
  },
  leave: async () => {
    details = null;
  },
  remove: async (userId) => {
    removed.add(userId);
  },
  resetCode: async () => {
    if (details) details = { ...details, code: details.code === 'K7M2XQ' ? 'P4RT9W' : 'K7M2XQ' };
  },
  nudge: async (userId) => {
    nudged.add(userId);
  },
};
