import { Redirect } from 'expo-router';

/** A link to a page that doesn't exist, for example from an old version of the app */
export default function NotFoundScreen() {
  return <Redirect href="/" />;
}
