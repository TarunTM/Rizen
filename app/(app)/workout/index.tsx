import { Redirect } from 'expo-router';
import { useState } from 'react';

import { Logger } from '@/components/Logger';
import { useSession } from '@/stores/session';

/** The workout in progress. */
export default function WorkoutScreen() {
  const session = useSession((state) => state.session);
  const [hadSession] = useState(session !== null);

  if (session) return <Logger session={session} />;
  // Finished or discarded: the next page is on its way. Without a workout there is nothing here.
  return hadSession ? null : <Redirect href="/" />;
}
