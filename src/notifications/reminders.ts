import * as Notifications from 'expo-notifications';

import { useAccount } from '@/cloud/account';
import { readStreak } from '@/db/schedule';
import { getUser } from '@/db/user';
import { getNextWorkout } from '@/db/workouts';
import { trimForComeback } from '@/lib/comeback';
import { toDay } from '@/lib/date';
import { planReminders, type Reminder } from '@/lib/reminders';
import { estimateMinutes } from '@/lib/session';
import { inOrder } from '@/notifications/queue';
import { CHANNELS, useNotificationAccess } from '@/notifications/setup';
import { useSession } from '@/stores/session';

/** Each reminder is named after its day. So a new one replaces the old one of that day. */
const PREFIX = 'day-';

function readReminders(): Reminder[] {
  const now = new Date();
  const { schedule, trained, lastTrained } = readStreak(toDay(now));
  const { reminderTime, nudges } = getUser();
  const day = getNextWorkout()?.day;
  return planReminders({
    now,
    schedule,
    trained,
    lastTrained,
    next: day
      ? {
          name: day.name,
          minutes: estimateMinutes(day.exercises),
          shortMinutes: estimateMinutes(trimForComeback(day.exercises)),
        }
      : null,
    training: useSession.getState().session !== null,
    reminderTime,
    nudges,
  });
}

/**
 * Gives the phone the reminders of the next days. They depend on what you did, so this runs again
 * after every workout, every time you leave the app, and when you change the settings.
 */
export function updateReminders() {
  inOrder(async () => {
    const { access } = useNotificationAccess.getState();
    // The app just opened. This runs again once we know, so leave what the phone holds alone.
    if (access === 'unknown') return;
    // Signed out: this phone may be somebody else's now.
    const signedOut = useAccount.getState().status === 'signed out';
    const reminders = access === 'allowed' && !signedOut ? readReminders() : [];

    for (const { day, at, title, body } of reminders) {
      await Notifications.scheduleNotificationAsync({
        identifier: PREFIX + day,
        content: { title, body },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: at,
          channelId: CHANNELS.reminders,
        },
      });
    }

    const wanted = new Set(reminders.map(({ day }) => PREFIX + day));
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const { identifier } of scheduled) {
      if (identifier.startsWith(PREFIX) && !wanted.has(identifier)) {
        await Notifications.cancelScheduledNotificationAsync(identifier);
      }
    }
  });
}
