import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Notifications from 'expo-notifications';

import { callServer } from '@/cloud/client';

/** Expo's name for this app. It is there after the first build in Expo's cloud. */
const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId;
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

let token: string | null = null;

/** Tells the server where a nudge should go. Does nothing in Expo Go, which can't receive them. */
export async function receiveNudges() {
  if (!projectId || isExpoGo) return;
  try {
    await Notifications.setNotificationChannelAsync('nudges', {
      name: 'Nudges from your group',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    await callServer('save_push_token', { p_token: token });
  } catch (error) {
    // The Groups page still shows it.
    console.warn('Nudges can’t reach this phone as a notification:', error);
  }
}

/** Before signing out: this phone is no longer yours to nudge. */
export async function stopNudges() {
  if (!token) return;
  try {
    await callServer('remove_push_token', { p_token: token });
    token = null;
  } catch (error) {
    console.warn('Could not remove this phone:', error);
  }
}
