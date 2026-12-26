import { callServer, getServerAsYou } from '@/cloud/client';
import { useAccount } from '@/cloud/account';
import { isDemo } from '@/db/demoMode';
import { getWeeklyGoal } from '@/db/schedule';
import {
  getUnsentIds,
  getWorkoutsToSend,
  markSent,
  sendToAccount,
  type WorkoutToSend,
} from '@/db/sending';
import { getUser } from '@/db/user';
import { isOffline } from '@/lib/cloudErrors';
import { toDay } from '@/lib/date';

const AT_ONCE = 25;

/** Until you tell us your name. You need one before your group can see you. */
const NO_NAME = 'New member';

/** What the server has, so we don't send the same again. */
let sentProfile = '';

async function sendProfile(userId: string) {
  const { name } = getUser();
  const values = {
    p_name: name ?? NO_NAME,
    p_weekly_goal: Math.min(Math.max(getWeeklyGoal(toDay(new Date())), 1), 7),
  };
  const profile = JSON.stringify([userId, values]);
  if (profile === sentProfile) return;
  await callServer('save_profile', values);
  sentProfile = profile;
}

async function send(userId: string, workouts: WorkoutToSend[]) {
  const rows = workouts.map(({ row }) => ({ ...row, user_id: userId }));
  const server = await getServerAsYou();
  const { error } = await server.from('workouts').upsert(rows, { onConflict: 'user_id,id' });
  if (error) throw error;
  markSent(workouts);
}

async function sendAll() {
  const { userId } = useAccount.getState();
  if (!userId || isDemo) return;
  sendToAccount(userId);
  await sendProfile(userId);

  const ids = getUnsentIds();
  for (let start = 0; start < ids.length; start += AT_ONCE) {
    const workouts = getWorkoutsToSend(ids.slice(start, start + AT_ONCE));
    try {
      await send(userId, workouts);
    } catch (error) {
      if (isOffline(error) || workouts.length === 1) throw error;
      // One the server doesn't accept must not hold up the others.
      for (const workout of workouts) {
        await send(userId, [workout]).catch((reason) => {
          if (isOffline(reason)) throw reason;
          console.warn('The server did not take this workout:', workout.row.id, reason);
        });
      }
    }
  }
}

let running: Promise<void> | null = null;
let again = false;

/**
 * Sends your finished workouts to your account, and what your group may see. The phone stays the
 * source of truth: this never changes a workout, and without a connection it simply tries later.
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
        await sendAll();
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
