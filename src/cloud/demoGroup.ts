import type { GroupServer } from '@/cloud/groupServer';
import { getWorkoutsBetween } from '@/db/history';
import { readWeekGoal } from '@/db/schedule';
import { getUser } from '@/db/user';
import type { CharacterId } from '@/lib/characters';
import { addDays, daysBetween, mondayOf, type Day } from '@/lib/date';
import type { Checkin, Group, Member } from '@/lib/group';

/** [name, animal, goal, days since Monday with a workout, trained today, part of the goal so far] */
const CREW = [
  ['Aman Verma', 'tiger', 5, 4, true, 0.86],
  ['Riya Kapoor', 'fox', 4, 2, false, 0.92],
  ['Kabir Singh', 'bear', 3, 3, true, 0.97],
  ['Sara Thomas', 'panda', 4, 1, false, 0.45],
  ['Dev Nair', 'penguin', 6, 3, false, 0.6],
  ['Meera Joshi', 'cat', 3, 3, false, 0.95],
  ['Arjun Rao', 'lion', 4, 2, true, 0.7],
] as const satisfies [string, CharacterId, number, number, boolean, number][];

const firstOf = { month: (day: Day) => `${day.slice(0, 7)}-01`, year: (day: Day) => `${day.slice(0, 4)}-01-01` };

const NAMES = ['Push Day', 'Pull Day', 'Leg Day', 'Upper A', 'Full Body A'];

function makeCrew(today: Day) {
  const monday = mondayOf(today);
  const members: Member[] = [];
  const checkins: Checkin[] = [];
  CREW.forEach(([name, character, goal, wanted, trainedToday, steady], person) => {
    const id = `demo-${person}`;
    const days: Day[] = trainedToday ? [today] : [];
    // On a Monday nobody has trained before today yet.
    for (let day = addDays(today, -1); day >= monday && days.length < wanted; ) {
      days.push(day);
      day = addDays(day, -1);
    }
    const since = (first: Day) =>
      Math.max(
        days.filter((day) => day >= first).length,
        Math.round(((daysBetween(first, today) + 1) / 7) * goal * steady),
      );
    members.push({
      id,
      name,
      character,
      goal,
      done: days.length,
      doneMonth: since(firstOf.month(today)),
      doneYear: since(firstOf.year(today)),
      trainedToday,
      nudgedToday: false,
    });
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
  const { name, character } = getUser();
  const member: Member = {
    id: 'you',
    name: name ?? 'You',
    character,
    goal,
    done,
    doneMonth: getWorkoutsBetween(firstOf.month(today), today).length,
    doneYear: getWorkoutsBetween(firstOf.year(today), today).length,
    trainedToday: mine.some(({ date }) => date === today),
    nudgedToday: false,
  };
  return { member, mine };
}

/** Without who is in it, that is `people`: ids from the crew. */
type DemoGroup = Pick<Group, 'id' | 'name' | 'icon' | 'code' | 'ownerId'> & { people: string[] };

const IRON_CREW: DemoGroup = {
  id: 'demo-iron',
  name: 'Iron Crew',
  icon: 'flame',
  code: 'K7M2XQ',
  ownerId: 'you',
  people: ['demo-0', 'demo-1', 'demo-2', 'demo-3', 'demo-4'],
};
const OFFICE: DemoGroup = {
  id: 'demo-office',
  name: 'Office Lifters',
  icon: 'rocket',
  code: 'P4RT9W',
  ownerId: 'demo-5',
  people: ['demo-5', 'demo-6', 'demo-1'],
};

/** Lives in memory: every start of the app brings both groups back. */
let groups = [IRON_CREW, OFFICE];
let made = 0;
const nudged = new Set<string>();

/** As the server does: every code is another one. */
const newCode = () => `NEW${CODE_LETTERS[made++ % CODE_LETTERS.length]}42`;
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';

const update = (id: string, values: (group: DemoGroup) => Partial<DemoGroup>) => {
  groups = groups.map((group) => (group.id === id ? { ...group, ...values(group) } : group));
};

/** Plays the server while the demo data is on. */
export const demoGroup: GroupServer = {
  load: async (today) => {
    const { member: you, mine } = makeYou(today);
    const crew = makeCrew(today);
    return groups.map(({ people, ...group }) => ({
      ...group,
      youId: 'you',
      members: [
        you,
        ...crew.members
          .filter(({ id }) => people.includes(id))
          .map((other) => ({ ...other, nudgedToday: nudged.has(other.id) })),
      ],
      checkins: [...mine, ...crew.checkins.filter(({ userId }) => people.includes(userId))].sort(
        (a, b) => b.date.localeCompare(a.date),
      ),
      nudgedBy: group.id === OFFICE.id ? 'Riya Kapoor' : null,
    }));
  },
  create: async (name, icon) => {
    const code = newCode();
    groups = [...groups, { id: code, name, icon, code, ownerId: 'you', people: [] }];
    return code;
  },
  join: async (code) => {
    if (groups.some((group) => group.code === code)) return;
    const found = [IRON_CREW, OFFICE].find((group) => group.code === code);
    if (!found) throw { message: 'wrong_code' };
    groups = [...groups.filter(({ id }) => id !== found.id), found];
  },
  leave: async (groupId) => {
    groups = groups.filter(({ id }) => id !== groupId);
  },
  remove: async (groupId, userId) => {
    update(groupId, ({ people }) => ({
      people: people.filter((id) => id !== userId),
      code: newCode(),
    }));
  },
  resetCode: async (groupId) => update(groupId, () => ({ code: newCode() })),
  nudge: async (userId) => {
    nudged.add(userId);
  },
};
