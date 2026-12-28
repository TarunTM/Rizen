import { useEffect } from 'react';
import { AppState } from 'react-native';

import { keepSignedIn, useAccount, watchAccount } from '@/cloud/account';
import { forgetGroups } from '@/cloud/group';
import { closeOwnData, openOwnData } from '@/cloud/ownData';
import { forgetSentProfile, sync } from '@/cloud/sync';
import { isDemo } from '@/db/demoMode';
import { receiveNudges } from '@/notifications/push';
import { useNotificationAccess } from '@/notifications/setup';
import { useSession } from '@/stores/session';

/**
 * Keeps this phone and your account the same in the background: when you sign in, open or leave
 * the app, or finish a workout. Runs once, around the whole app.
 */
export function useCloud(databaseReady: boolean) {
  const { status, userId, validUntil } = useAccount();
  const training = useSession((state) => state.session !== null);
  const allowed = useNotificationAccess((state) => state.access === 'allowed');

  useEffect(() => {
    if (!databaseReady) return;
    const stopWatching = watchAccount();
    keepSignedIn(true);
    const listener = AppState.addEventListener('change', (state) => {
      keepSignedIn(state === 'active');
      // On leaving too: maybe you changed your name or a plan.
      if (state !== 'inactive') sync();
    });
    return () => {
      stopWatching();
      listener.remove();
    };
  }, [databaseReady]);

  useEffect(() => {
    if (status === 'signed out') {
      forgetSentProfile();
      forgetGroups();
      closeOwnData();
    }
    // While you train, syncing waits: the logger comes first.
    if (userId) openOwnData(userId).then(() => (training ? undefined : sync()));
  }, [status, userId, validUntil, training]);

  useEffect(() => {
    if (userId && allowed && !isDemo) receiveNudges();
  }, [userId, allowed]);
}
