import Storage from 'expo-sqlite/kv-store';
import { DevSettings } from 'react-native';

/**
 * Only while we build the app: a second database full of made-up workouts, to see every screen
 * filled. Your own data is in another file, which the demo never opens.
 */
const KEY = 'demo';

const read = () => (__DEV__ ? Storage.getItemSync(KEY) : null);

/** Which database this start of the app uses. It can't change until the next start. */
export const isDemo = read() === 'on' || read() === 'fill';

/** True once after you switch the demo on, so its last workout is always yesterday's. */
export const shouldFillDemo = () => read() === 'fill';

export const markDemoFilled = () => Storage.setItemSync(KEY, 'on');

/** Starts the app again, with the other database. */
export function switchDemo(on: boolean) {
  Storage.setItemSync(KEY, on ? 'fill' : 'off');
  // Expo's own reloadAppAsync does nothing in Expo Go. This one only works while developing.
  DevSettings.reload('Switching the demo data');
}
