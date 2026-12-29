import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useOwnData } from '@/cloud/ownData';
import { canCount, countNow } from '@/cloud/statistics';
import { useSession } from '@/stores/session';

/**
 * Counts in the background, only if you allowed it: when you open the app, and after a workout.
 * Runs once, around the whole app.
 */
export function useCounting() {
  const ready = useOwnData((data) => data.state === 'ready');
  const training = useSession((state) => state.session !== null);

  useEffect(() => {
    // While you train it waits: the logger comes first.
    if (!canCount || !ready || training) return;
    countNow();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') countNow();
    });
    return () => listener.remove();
  }, [ready, training]);
}
