import Storage from 'expo-sqlite/kv-store';

import { getUnsentIds } from '@/db/sending';
import { readPart } from '@/db/accountData';
import { getUser } from '@/db/user';
import { PARTS, printOf, type Part } from '@/lib/accountData';
import { useSession } from '@/stores/session';

/** What this phone and your account had in common the last time they talked */
export type Synced = {
  userId: string;
  parts: {
    [P in Part]?: {
      /** Of what the phone had. Different now? Then you changed something here. */
      print: string;
      /** The server's time. Different now? Then something changed on another phone. */
      at: string;
    };
  };
  /** Workouts that reached your account after this are new to this phone. */
  workoutsSince: string | null;
};

const KEY = 'synced';

export function readSynced(userId: string): Synced {
  try {
    const saved = JSON.parse(Storage.getItemSync(KEY) ?? 'null') as Synced | null;
    if (saved?.userId === userId) return saved;
  } catch {
    // Then both sides meet as if it were the first time. Nothing gets lost by that.
  }
  return { userId, parts: {}, workoutsSince: null };
}

export function saveSynced(synced: Synced) {
  Storage.setItemSync(KEY, JSON.stringify(synced));
}

export function forgetSynced() {
  Storage.removeItemSync(KEY);
}

/** This phone has something its owner's account doesn't have yet. */
export function hasUnsent(): boolean {
  const { accountId } = getUser();
  if (!accountId || useSession.getState().session || getUnsentIds().length > 0) return true;
  const { parts } = readSynced(accountId);
  return PARTS.some((part) => parts[part]?.print !== printOf(readPart(part)));
}
