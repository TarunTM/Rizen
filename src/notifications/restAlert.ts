import * as Notifications from 'expo-notifications';

import { inOrder } from '@/notifications/queue';
import { CHANNELS } from '@/notifications/setup';

/** One fixed name, so a new alert replaces the old one. */
const ID = 'rest-timer';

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
