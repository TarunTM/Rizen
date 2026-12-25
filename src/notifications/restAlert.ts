import * as Notifications from 'expo-notifications';

import { CHANNELS } from '@/notifications/setup';

/** One fixed name, so a new alert replaces the old one. */
const ID = 'rest-timer';

/** One after the other. Otherwise "stop" could overtake the "start" right before it. */
let queue: Promise<unknown> = Promise.resolve();
const inOrder = (step: () => Promise<unknown>) => {
  queue = queue
    .then(step)
    // The timer in the app still works, so this is no reason to stop.
    .catch((error: unknown) => console.warn('Rest alert:', error));
};

/** Rings at that moment, also while the app is closed. */
export function scheduleRestAlert(endsAt: number, next: string) {
  inOrder(() =>
    Notifications.scheduleNotificationAsync({
      identifier: ID,
      content: { title: 'Rest is over', body: next },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: endsAt,
        channelId: CHANNELS.rest,
      },
    }),
  );
}

/** Stops an alert that is still to come, and clears one that already rang. */
export function removeRestAlert() {
  inOrder(() => Notifications.cancelScheduledNotificationAsync(ID));
  inOrder(() => Notifications.dismissNotificationAsync(ID));
}
