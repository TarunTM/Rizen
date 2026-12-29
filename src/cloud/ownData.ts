import { create } from 'zustand';

import { useAccount } from '@/cloud/account';
import { forgetStatistics } from '@/cloud/statistics';
import { receiveAll } from '@/cloud/sync';
import { forgetSynced, hasUnsent, readSynced } from '@/cloud/synced';
import { removeOwnData } from '@/db/accountData';
import { isDemo } from '@/db/demoMode';
import { markAllUnsent, sendToAccount } from '@/db/sending';
import { getUser, updateUser } from '@/db/user';
import { forgetSession, useSession } from '@/stores/session';
import { restoreUnits } from '@/stores/units';
import { checkWelcome } from '@/stores/welcome';

type OwnData = {
  /**
   * - `closed`: nobody is signed in, or we didn't look yet
   * - `loading`: your first time on this phone, so your data is on its way
   * - `ready`: what is on this phone is yours
   * - `failed`: we couldn't get your data
   * - `taken`: somebody else has changes on this phone that their account doesn't have
   */
  state: 'closed' | 'loading' | 'ready' | 'failed' | 'taken';
  error: unknown;
};

/** Is what's on this phone the data of who is signed in? Only then the app opens. */
export const useOwnData = create<OwnData>(() => ({
  state: isDemo ? 'ready' : 'closed',
  error: null,
}));

function show(state: OwnData['state'], error: unknown = null) {
  // First, so the app doesn't flash up behind the questions for a new account.
  if (state === 'ready') checkWelcome();
  useOwnData.setState({ state, error });
}

/** Removes everything of the last person from this phone. */
export function emptyPhone() {
  if (isDemo) return;
  // First, so an empty phone never looks like you deleted it all.
  forgetSynced();
  forgetSession();
  forgetStatistics();
  removeOwnData();
  restoreUnits();
}

async function open(userId: string, replace: boolean) {
  if (getUser().accountId !== null) {
    if (!replace && hasUnsent()) return show('taken');
    emptyPhone();
  }
  // What you did before you had an account comes along.
  markAllUnsent();
  show('loading');
  try {
    await receiveAll(userId);
    const account = useAccount.getState();
    if (account.userId !== userId) return;
    // A new account: the name you just signed up with counts, not one from before.
    const isNew = readSynced(userId).parts.profile === undefined;
    if (account.name && (isNew || !getUser().name)) updateUser({ name: account.name });
    sendToAccount(userId);
    show('ready');
  } catch (error) {
    if (useAccount.getState().userId === userId) show('failed', error);
  }
}

let opening: { userId: string; done: Promise<void> } | null = null;

/**
 * Gets this phone ready for who just signed in. `replace` also removes changes of somebody else
 * that are nowhere else.
 */
export function openOwnData(userId: string, replace = false): Promise<void> {
  if (isDemo) return Promise.resolve();
  // The normal case. Needs no connection.
  if (getUser().accountId === userId) {
    show('ready');
    return Promise.resolve();
  }
  // Not in the middle of a workout. This runs again when it is done.
  if (useSession.getState().session && !replace && getUser().accountId === null) {
    return Promise.resolve();
  }
  if (opening?.userId === userId) return opening.done;
  const done = open(userId, replace).finally(() => {
    if (opening?.done === done) opening = null;
  });
  opening = { userId, done };
  return done;
}

/** You signed out. Your data stays on the phone, for when you come back. */
export function closeOwnData() {
  if (!isDemo) show('closed');
}
