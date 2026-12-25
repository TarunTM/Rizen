import * as Notifications from 'expo-notifications';
import { LogBox } from 'react-native';
import { create } from 'zustand';

// Expo Go warns that it can't receive notifications from a server. Ours come from the phone itself,
// and those do work.
LogBox.ignoreLogs([
  '`expo-notifications` functionality is not fully supported in Expo Go',
  '[expo-notifications] Push notifications (remote notifications) are unavailable in Expo Go',
]);

// While you are looking at the app, the app itself shows it.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Android groups notifications in channels. People can switch each one off in their settings. */
export const CHANNELS = { rest: 'rest-timer', reminders: 'reminders' } as const;

type NotificationAccess = {
  /**
   * - `unknown`: not checked yet, or this phone has no notifications
   * - `can ask`: Android will show its question
   * - `blocked`: only the phone's settings can change it now
   */
  access: 'unknown' | 'allowed' | 'can ask' | 'blocked';
};

export const useNotificationAccess = create<NotificationAccess>(() => ({ access: 'unknown' }));

const toAccess = ({ granted, canAskAgain }: { granted: boolean; canAskAgain: boolean }) =>
  granted ? 'allowed' : canAskAgain ? 'can ask' : 'blocked';

/** At the start, and when you come back: maybe you changed it in the phone's settings. */
export async function checkNotificationAccess() {
  try {
    await Notifications.setNotificationChannelAsync(CHANNELS.rest, {
      name: 'Rest timer',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 400, 200, 400],
    });
    await Notifications.setNotificationChannelAsync(CHANNELS.reminders, {
      name: 'Workout reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    const access = toAccess(await Notifications.getPermissionsAsync());
    useNotificationAccess.setState({ access });
  } catch (error) {
    // The app works without notifications, so this is no reason to stop.
    console.warn('Notifications are not available:', error);
  }
}

/** Shows Android's own question. */
export async function askForNotifications() {
  try {
    const access = toAccess(await Notifications.requestPermissionsAsync());
    useNotificationAccess.setState({ access });
  } catch (error) {
    console.warn('Could not ask for notifications:', error);
  }
}
