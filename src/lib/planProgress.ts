/**
 * Where you are in a plan. After the last day it starts again.
 *
 * `lastDone` is the index of the day you finished last, or null if you haven't started.
 * `next` is the index of the day to do now, `progress` goes from 0 to 1.
 */
export function planProgress(lastDone: number | null, dayCount: number) {
  const after = lastDone === null ? 0 : lastDone + 1;
  const next = after < dayCount ? after : 0;
  return { next, progress: dayCount > 0 ? next / dayCount : 0 };
}
