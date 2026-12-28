import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useAccount } from '@/cloud/account';
import { useNotificationAccess } from '@/notifications/setup';
import { updateReminders } from '@/notifications/reminders';
import { useSession } from '@/stores/session';

/** Keeps the reminders of the next days up to date. Runs once, around the whole app. */
export function useReminders(databaseReady: boolean) {
  const allowed = useNotificationAccess((state) => state.access === 'allowed');
  const training = useSession((state) => state.session !== null);

  const status = useAccount((account) => account.status);

  useEffect(() => {
    if (!databaseReady) return;
    updateReminders();
    // Leaving the app: whatever you changed, the phone now knows about it.
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'background') updateReminders();
    });
    return () => listener.remove();
  }, [databaseReady, allowed, training, status]);
}
