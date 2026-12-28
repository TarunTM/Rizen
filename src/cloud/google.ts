import { TurboModuleRegistry } from 'react-native';

type Google = typeof import('@react-native-google-signin/google-signin');

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/**
 * Android's own list of Google accounts. Not in Expo Go: Google only answers an app it knows, and
 * loading the package there would crash. Without it, account.ts uses the browser.
 */
export const hasGoogleList = Boolean(webClientId) && TurboModuleRegistry.get('RNGoogleSignin') !== null;

/** Lets you pick a Google account. Null if you closed the choice. */
export async function askGoogle(): Promise<string | null> {
  const { GoogleSignin } = require('@react-native-google-signin/google-signin') as Google;
  GoogleSignin.configure({ webClientId });
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  // Without this it takes the account of last time, and you can't pick another one.
  await GoogleSignin.signOut();
  const answer = await GoogleSignin.signIn();
  return answer.type === 'success' ? answer.data.idToken : null;
}
