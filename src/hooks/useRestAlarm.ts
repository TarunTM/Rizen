import { useEffect } from 'react';
import { AppState, Vibration } from 'react-native';

import { currentExerciseId, nextSet, stopRest } from '@/lib/session';
import { formatSet } from '@/lib/sets';
import { removeRestAlert, scheduleRestAlert } from '@/notifications/restAlert';
import { checkNotificationAccess, useNotificationAccess } from '@/notifications/setup';
import { changeSession, useSession } from '@/stores/session';
import { getUnits } from '@/stores/units';

/** Later than this, the notification has already told you. */
const ON_TIME_MS = 1500;

/** "Bench Press, set 3: 60 kg × 8" */
function describeNextSet(): string {
  const { session } = useSession.getState();
  const next = session && nextSet(session, currentExerciseId(session));
  if (!next) return '';
  return `${next.item.exercise.name}, set ${next.number}: ${formatSet(next.set, getUnits())}`;
}

/**
 * Tells you when your rest is over: the phone vibrates if the app is open, else you get a
 * notification. Runs once, around the whole app.
 */
export function useRestAlarm() {
  const rest = useSession((state) => state.session?.rest ?? null);
  const allowed = useNotificationAccess((state) => state.access === 'allowed');

  useEffect(() => {
    checkNotificationAccess();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkNotificationAccess();
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!rest) return;

    const end = () => {
      if (Date.now() - rest.endsAt < ON_TIME_MS) Vibration.vibrate(500);
      changeSession(stopRest);
    };
    const timer = setTimeout(end, Math.max(rest.endsAt - Date.now(), 0));
    return () => clearTimeout(timer);
  }, [rest]);

  // The phone keeps this one, so it also rings while Android has paused the app.
  useEffect(() => {
    if (!rest || !allowed) return;

    const schedule = () => {
      if (rest.endsAt > Date.now()) scheduleRestAlert(rest.endsAt, describeNextSet());
    };
    schedule();
    // You may have changed your next set during the rest. You read the alert outside the app, so
    // it is enough to write it again when you leave.
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'background') schedule();
    });
    return () => {
      listener.remove();
      removeRestAlert();
    };
  }, [rest, allowed]);
}
