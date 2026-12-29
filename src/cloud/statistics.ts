import Constants from 'expo-constants';
import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

import { getSavedLogin } from '@/cloud/client';
import { isDemo } from '@/db/demoMode';
import { getFinishedAfter, getLastWorkout } from '@/db/history';
import { readToday } from '@/db/today';
import { newId } from '@/db/workouts';
import {
  countNew,
  NO_MARKS,
  stillWaiting,
  toBatch,
  toUuid,
  type Marks,
  type Results,
  type Situation,
  type Waiting,
} from '@/lib/statistics';

// From .env.local, see docs/analytics.md. The key ends up in the app and may be public: you can
// only send with it, not read.
const key = process.env.EXPO_PUBLIC_POSTHOG_KEY;
const host = process.env.EXPO_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com';

/** Without a key the app doesn't ask, and counts nothing. */
export const canCount = Boolean(key) && !isDemo;

type Statistics = {
  /** Null: you didn't answer yet. */
  allowed: boolean | null;
  /**
   * Made at random on this phone when you say yes. It tells us that two things were done by the
   * same person, not by whom. So never save it in the account.
   */
  id: string;
  marks: Marks;
  /** Not sent yet */
  waiting: Waiting[];
};

const NO_ANSWER: Statistics = { allowed: null, id: '', marks: NO_MARKS, waiting: [] };
/** About a year without a connection. Then the oldest go. */
const MAX_WAITING = 500;
const TIMEOUT_MS = 20_000;

const KEY = 'statistics';

function readSaved(): Statistics {
  try {
    return { ...NO_ANSWER, ...JSON.parse(Storage.getItemSync(KEY) ?? '{}') };
  } catch {
    return NO_ANSWER;
  }
}

export const useStatistics = create<Statistics>(() => (canCount ? readSaved() : NO_ANSWER));

function save(changes: Partial<Statistics>) {
  useStatistics.setState(changes);
  Storage.setItemSync(KEY, JSON.stringify(useStatistics.getState()));
}

/** Your answer to our question. You can change it in Settings. */
export function allowStatistics(allowed: boolean) {
  const { id } = useStatistics.getState();
  save({ allowed, id: id || (allowed ? newId() : ''), waiting: [] });
  countNow();
}

/** The phone goes to somebody else, or you deleted your account. */
export function forgetStatistics() {
  if (!canCount) return;
  useStatistics.setState(NO_ANSWER);
  Storage.removeItemSync(KEY);
}

function readSituation({ workoutsUntil }: Marks): Situation {
  const { today, todo } = readToday();
  const signedUpAt = Date.parse(getSavedLogin()?.user.created_at ?? '');
  return {
    now: Date.now(),
    today,
    signedUpAt: Number.isNaN(signedUpAt) ? null : signedUpAt,
    breakAfter: todo === 'comeback' ? (getLastWorkout()?.date ?? null) : null,
    workouts: getFinishedAfter(new Date(workoutsUntil)),
  };
}

/**
 * Counts what is new since the last time, if you allow it, and sends it. It never gets in the way:
 * what doesn't work now is made up for the next time.
 */
export function countNow() {
  const { allowed, marks, waiting } = useStatistics.getState();
  if (!allowed) return;
  try {
    const { counted, marks: newMarks } = countNew(readSituation(marks), marks);
    if (counted.length > 0) {
      const added = counted.map((item) => ({ ...item, uuid: toUuid(item.at, newId()) }));
      save({ marks: newMarks, waiting: [...waiting, ...added].slice(-MAX_WAITING) });
    }
  } catch (error) {
    console.warn('Could not count:', error);
  }
  send();
}

let sending = false;

async function send() {
  const { id, waiting: sent } = useStatistics.getState();
  if (sending || sent.length === 0) return;
  sending = true;
  const giveUp = new AbortController();
  const timer = setTimeout(() => giveUp.abort(), TIMEOUT_MS);
  try {
    const now = new Date();
    const answer = await fetch(`${host}/i/v1/analytics/events`, {
      method: 'POST',
      signal: giveUp.signal,
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Rizen',
        'PostHog-Sdk-Info': `rizen/${Constants.expoConfig?.version ?? '0'}`,
        'PostHog-Request-Id': toUuid(now.getTime(), newId()),
        'PostHog-Attempt': '1',
        'PostHog-Request-Timestamp': now.toISOString(),
      },
      body: JSON.stringify(toBatch(sent, id, now)),
    });
    const { results } = answer.ok ? ((await answer.json()) as { results?: Results }) : {};
    // You may have said no in the meantime, or somebody else has the phone now.
    if (useStatistics.getState().id !== id) return;
    save({ waiting: stillWaiting(useStatistics.getState().waiting, sent, answer.status, results) });
  } catch {
    // No connection. We try again the next time the app opens.
  } finally {
    clearTimeout(timer);
    sending = false;
  }
}
