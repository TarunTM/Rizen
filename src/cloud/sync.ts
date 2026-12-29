import { useAccount } from '@/cloud/account';
import { callServer, getServerAsYou } from '@/cloud/client';
import { readSynced, saveSynced } from '@/cloud/synced';
import {
  readPart,
  saveFromAccount,
  writePart,
  type WorkoutFromAccount,
} from '@/db/accountData';
import { announceBackgroundChange } from '@/db/backgroundChanges';
import { isDemo } from '@/db/demoMode';
import { updateRewards } from '@/db/rewards';
import { getWeeklyGoal } from '@/db/schedule';
import { getUnsentIds, getWorkoutsToSend, markSent, type WorkoutToSend } from '@/db/sending';
import { getUser } from '@/db/user';
import { mergePart, PARTS, printOf, type AccountData, type Part } from '@/lib/accountData';
import { isOffline } from '@/lib/cloudErrors';
import { toDay } from '@/lib/date';
import { useSession } from '@/stores/session';
import { restoreUnits } from '@/stores/units';

const AT_ONCE = 25;
const RECEIVE_AT_ONCE = 200;
/** Two phones can send at the same moment. Looking back a bit makes sure we miss neither. */
const LOOK_BACK_MS = 60_000;

/** Until you tell us your name. You need one before your group can see you. */
const NO_NAME = 'New member';

/** What the server has, so we don't send the same again. */
let sentProfile = '';

/** What your group may see */
async function sendProfile(userId: string) {
  const { name, character } = getUser();
  const values = {
    p_name: name ?? NO_NAME,
    p_weekly_goal: Math.min(Math.max(getWeeklyGoal(toDay(new Date())), 1), 7),
  };
  const profile = JSON.stringify([userId, values, character]);
  if (profile === sentProfile) return;
  await callServer('save_profile', values);
  if (character) {
    // Only a picture: if it doesn't work, your workouts still have to go through.
    await callServer('save_character', { p_character: character }).catch((error) => {
      if (isOffline(error)) throw error;
      console.warn('Could not save your character:', error);
    });
  }
  sentProfile = profile;
}

// ───────────────────────── From your account ─────────────────────────

/** While we waited you may have signed out, or started a workout. Then your data stays as it is. */
const canReceive = (userId: string) =>
  useAccount.getState().userId === userId && useSession.getState().session === null;

type News = { [P in Part]: { part: P; data: AccountData[P]; updated_at: string } }[Part];

function receivePart<P extends Part>(
  userId: string,
  { part, data, updated_at: at }: { part: P; data: AccountData[P]; updated_at: string },
) {
  const synced = readSynced(userId);
  const before = synced.parts[part];
  const mine = readPart(part);
  const isChangedHere = before?.print !== printOf(mine);
  const next = isChangedHere ? mergePart(part, mine, data, before === undefined) : data;
  writePart(part, next);
  // With something the account doesn't have, this print doesn't match, and `sendParts` sends it.
  const print = printOf(next) === printOf(data) ? printOf(readPart(part)) : printOf(data);
  saveSynced({ ...synced, parts: { ...synced.parts, [part]: { print, at } } });
}

/** True if something on this phone is different now. */
async function receiveParts(userId: string): Promise<boolean> {
  const server = await getServerAsYou();
  const { data: times, error } = await server.from('account_data').select('part, updated_at');
  if (error) throw error;
  const { parts } = readSynced(userId);
  const changed = times.filter(({ part, updated_at }) => parts[part as Part]?.at !== updated_at);
  if (changed.length === 0) return false;

  const { data: news, error: noNews } = await server
    .from('account_data')
    .select('part, data, updated_at')
    .in(
      'part',
      changed.map(({ part }) => part),
    );
  if (noNews) throw noNews;
  if (!canReceive(userId)) return false;
  for (const part of PARTS) {
    const found = (news as News[]).find((one) => one.part === part);
    if (found) receivePart(userId, found);
  }
  return true;
}

/** True if there were any. */
async function receiveWorkouts(userId: string): Promise<boolean> {
  const server = await getServerAsYou();
  const since = readSynced(userId).workoutsSince;
  let last: string | null = null;
  for (let start = 0; ; start += RECEIVE_AT_ONCE) {
    let query = server.from('workouts').select('*');
    if (since) query = query.gt('updated_at', since);
    const { data, error } = await query
      .order('updated_at')
      .order('id')
      .range(start, start + RECEIVE_AT_ONCE - 1);
    if (error) throw error;
    if (!canReceive(userId)) return last !== null;
    if (data.length > 0) {
      saveFromAccount(data as WorkoutFromAccount[]);
      last = (data.at(-1) as { updated_at: string }).updated_at;
    }
    if (data.length < RECEIVE_AT_ONCE) break;
  }
  if (last === null) return false;
  const workoutsSince = new Date(new Date(last).getTime() - LOOK_BACK_MS).toISOString();
  saveSynced({ ...readSynced(userId), workoutsSince });
  return true;
}

/** Brings this phone up to date with your account. Not while you train: the logger comes first. */
export async function receiveAll(userId: string) {
  if (!canReceive(userId)) return;
  const newParts = await receiveParts(userId);
  const newWorkouts = await receiveWorkouts(userId);
  if (!newParts && !newWorkouts) return;
  updateRewards();
  restoreUnits();
  announceBackgroundChange();
}

// ───────────────────────── To your account ─────────────────────────

async function sendParts(userId: string) {
  for (const part of PARTS) {
    const data = readPart(part);
    const print = printOf(data);
    if (readSynced(userId).parts[part]?.print === print) continue;
    const server = await getServerAsYou();
    const { data: saved, error } = await server
      .from('account_data')
      .upsert({ user_id: userId, part, data }, { onConflict: 'user_id,part' })
      .select('updated_at')
      .single();
    if (error) throw error;
    const synced = readSynced(userId);
    saveSynced({
      ...synced,
      parts: { ...synced.parts, [part]: { print, at: saved.updated_at as string } },
    });
  }
}

async function sendWorkouts(userId: string, workouts: WorkoutToSend[]) {
  const rows = workouts.map(({ row }) => ({ ...row, user_id: userId }));
  const server = await getServerAsYou();
  const { error } = await server.from('workouts').upsert(rows, { onConflict: 'user_id,id' });
  if (error) throw error;
  markSent(workouts);
}

async function sendAllWorkouts(userId: string) {
  const ids = getUnsentIds();
  for (let start = 0; start < ids.length; start += AT_ONCE) {
    const workouts = getWorkoutsToSend(ids.slice(start, start + AT_ONCE));
    try {
      await sendWorkouts(userId, workouts);
    } catch (error) {
      if (isOffline(error) || workouts.length === 1) throw error;
      // One the server doesn't accept must not hold up the others.
      for (const workout of workouts) {
        await sendWorkouts(userId, [workout]).catch((reason) => {
          if (isOffline(reason)) throw reason;
          console.warn('The server did not take this workout:', workout.row.id, reason);
        });
      }
    }
  }
}

// ───────────────────────── Both ─────────────────────────

async function syncAll() {
  const { userId } = useAccount.getState();
  // What is on this phone may still be somebody else's: see ownData.ts.
  if (!userId || isDemo || getUser().accountId !== userId) return;
  await receiveAll(userId);
  await sendProfile(userId);
  // Without looking at your account first, this could undo a change from another phone.
  if (canReceive(userId)) await sendParts(userId);
  await sendAllWorkouts(userId);
}

let running: Promise<void> | null = null;
let again = false;

/**
 * Makes your account and this phone the same. The app never waits for it: everything is saved on
 * the phone first, and without a connection this simply tries later.
 */
export function sync(): Promise<void> {
  if (running) {
    // Something may have changed after that one looked.
    again = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        again = false;
        await syncAll();
      } while (again);
    } catch (error) {
      if (!isOffline(error)) console.warn('Could not sync:', error);
    } finally {
      running = null;
      again = false;
    }
  })();
  return running;
}

/** After signing out: the next account gets its own profile. */
export function forgetSentProfile() {
  sentProfile = '';
}
