import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

import { useAccount } from '@/cloud/account';
import { groupServer, type GroupServer } from '@/cloud/groupServer';
import { sync } from '@/cloud/sync';
import { isDemo } from '@/db/demoMode';
import { updateUser } from '@/db/user';
import { toDay } from '@/lib/date';
import type { CharacterId } from '@/lib/characters';
import type { Group } from '@/lib/group';

const server: GroupServer =
  __DEV__ && isDemo
    ? (require('@/cloud/demoGroup') as typeof import('@/cloud/demoGroup')).demoGroup
    : groupServer;

type GroupStore = {
  /** All groups you are in, the one you joined first on top */
  groups: Group[];
  /** When the server told us. Null: not yet. */
  loadedAt: number | null;
  loading: boolean;
  /** Why the last try failed. What you see is then from `loadedAt`. */
  error: unknown;
};

const EMPTY: GroupStore = { groups: [], loadedAt: null, loading: false, error: null };

export const useGroups = create<GroupStore>(() => EMPTY);

/** The last answer, so the page isn't empty without a connection */
const KEY = 'groups';
/** Goes up when a group gets new fields, so an old answer isn't read with holes in it. */
const VERSION = 2;
type Saved = { version: number; userId: string; groups: Group[]; loadedAt: number };

function readSaved(userId: string): Pick<GroupStore, 'groups' | 'loadedAt'> | null {
  try {
    const saved = JSON.parse(Storage.getItemSync(KEY) ?? 'null') as Saved | null;
    return saved?.version === VERSION && saved.userId === userId ? saved : null;
  } catch {
    return null;
  }
}

/** After signing out, or with another account */
export function forgetGroups() {
  useGroups.setState(EMPTY);
  if (!isDemo) Storage.removeItemSync(KEY);
}

/** The group with this code, if you are in it. Right after the start from the last answer. */
export function getGroupByCode(code: string): Group | undefined {
  const { userId } = useAccount.getState();
  const { groups, loadedAt } = useGroups.getState();
  const known = loadedAt === null && userId && !isDemo ? readSaved(userId)?.groups : groups;
  return known?.find((group) => group.code === code);
}

/** Sends your own workouts first, so you see yourself as your groups do. */
export async function loadGroups() {
  const { userId } = useAccount.getState();
  if (!userId) return;
  if (useGroups.getState().loadedAt === null && !isDemo) {
    const saved = readSaved(userId);
    if (saved) useGroups.setState({ groups: saved.groups, loadedAt: saved.loadedAt });
  }
  useGroups.setState({ loading: true });
  try {
    await sync();
    const groups = await server.load(toDay(new Date()));
    // You signed out while we waited.
    if (useAccount.getState().userId !== userId) return;
    const loadedAt = Date.now();
    useGroups.setState({ groups, loadedAt, loading: false, error: null });
    if (groups.length > 0) updateUser({ hadGroup: true });
    if (!isDemo) {
      const saved: Saved = { version: VERSION, userId, groups, loadedAt };
      Storage.setItemSync(KEY, JSON.stringify(saved));
    }
  } catch (error) {
    if (useAccount.getState().userId === userId) useGroups.setState({ loading: false, error });
  }
}

/** Does something on the server, then gets the groups as they are now. Throws if it didn't work. */
async function change<T>(step: () => Promise<T>): Promise<T> {
  try {
    return await step();
  } finally {
    // Also after a mistake: then what you saw was probably old.
    await loadGroups();
  }
}

/** Gives back the id of the new group. */
export const createGroup = async (name: string, icon: string) => {
  // Your name has to be there before the group.
  await sync();
  return change(() => server.create(name, icon));
};

/** Gives back the id of the group, or null if we couldn't load it yet. */
export const joinGroup = async (code: string) => {
  await sync();
  await change(() => server.join(code));
  return useGroups.getState().groups.find((group) => group.code === code)?.id ?? null;
};

export const leaveGroup = (groupId: string) => change(() => server.leave(groupId));
export const removeMember = (groupId: string, userId: string) =>
  change(() => server.remove(groupId, userId));
export const resetCode = (groupId: string) => change(() => server.resetCode(groupId));
export const nudge = (userId: string) => change(() => server.nudge(userId, toDay(new Date())));

/** Your animal. Saved on the phone at once, your groups see it as soon as there is a connection. */
export function pickCharacter(character: CharacterId) {
  updateUser({ character });
  return loadGroups();
}
