import { useRouter } from 'expo-router';

import { startPlanned, useSession } from '@/stores/session';

/** For every Start button outside the Record sheet: starts your next workout and opens it. */
export function useStartWorkout() {
  const router = useRouter();
  const running = useSession((state) => state.session !== null);

  const start = (options?: { short?: boolean }) => {
    startPlanned(options);
    router.navigate('/workout');
  };

  // There is only one workout at a time, so the button then leads back to it.
  return { label: running ? 'Resume' : 'Start', start };
}
