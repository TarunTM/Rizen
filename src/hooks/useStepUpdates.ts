import { useEffect } from 'react';
import { AppState } from 'react-native';

import { updateSteps } from '@/health/stepCounter';

/** Gets the steps your phone counted. Runs once, around the whole app. */
export function useStepUpdates(databaseReady: boolean) {
  useEffect(() => {
    if (!databaseReady) return;
    updateSteps();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') updateSteps();
    });
    return () => listener.remove();
  }, [databaseReady]);
}
