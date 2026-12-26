import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

import { useAccount } from '@/cloud/account';
import { groupServer, type GroupServer } from '@/cloud/groupServer';
import { sync } from '@/cloud/sync';
import { isDemo } from '@/db/demoMode';
import { updateUser } from '@/db/user';
import { toDay } from '@/lib/date';
import type { Group } from '@/lib/group';

const server: GroupServer =
  __DEV__ && isDemo
    ? (require('@/cloud/demoGroup') as typeof import('@/cloud/demoGroup')).demoGroup
    : groupServer;

type GroupStore = {
  /** Null: you are in none, or we don't know yet. See `loadedAt`. */
  group: Group | null;
  /** When the server told us. Null: not yet. */
  loadedAt: number | null;
  loading: boolean;
  /** Why the last try failed. What you see is then from `loadedAt`. */
  error: unknown;
};

const EMPTY: GroupStore = { group: null, loadedAt: null, loading: false, error: null };

export const useGroup = create<GroupStore>(() => EMPTY);

/** The last answer, so the page isn't empty without a connection */
const KEY = 'group';
type Saved = { userId: string; group: Group | null; loadedAt: number };

function readSaved(userId: string): Pick<GroupStore, 'group' | 'loadedAt'> | null {
  try {
    const saved = JSON.parse(Storage.getItemSync(KEY) ?? 'null') as Saved | null;
    return saved?.userId === userId ? saved : null;
  } catch {
    return null;
  }
}

/** After signing out, or with another account */
export function forgetGroup() {
  useGroup.setState(EMPTY);
  if (!isDemo) Storage.removeItemSync(KEY);
}

/** Sends your own workouts first, so you see yourself as your group does. */
export async function loadGroup() {
  const { userId } = useAccount.getState();
  if (!userId) return;
  if (useGroup.getState().loadedAt === null && !isDemo) {
    const saved = readSaved(userId);
    if (saved) useGroup.setState({ group: saved.group, loadedAt: saved.loadedAt });
  }
  useGroup.setState({ loading: true });
  try {
    await sync();
    const group = await server.load(toDay(new Date()));
    // You signed out while we waited.
    if (useAccount.getState().userId !== userId) return;
    const loadedAt = Date.now();
    useGroup.setState({ group, loadedAt, loading: false, error: null });
    if (group) updateUser({ hadGroup: true });
    if (!isDemo) Storage.setItemSync(KEY, JSON.stringify({ userId, group, loadedAt } as Saved));
  } catch (error) {
    if (useAccount.getState().userId === userId) useGroup.setState({ loading: false, error });
  }
}

/** Does something on the server, then gets the group as it is now. Throws if it didn't work. */
async function change(step: () => Promise<void>) {
  try {
    await step();
  } finally {
    // Also after a mistake: then what you saw was probably old.
    await loadGroup();
  }
}

export const createGroup = async (name: string, icon: string) => {
  // Your name has to be there before the group.
  await sync();
  await change(() => server.create(name, icon));
};
export const joinGroup = async (code: string) => {
  await sync();
  await change(() => server.join(code));
};
export const leaveGroup = () => change(server.leave);
export const removeMember = (userId: string) => change(() => server.remove(userId));
export const resetCode = () => change(server.resetCode);
export const nudge = (userId: string) => change(() => server.nudge(userId, toDay(new Date())));
