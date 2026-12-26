import { useEffect } from 'react';
import { AppState } from 'react-native';

import { keepSignedIn, useAccount, watchAccount } from '@/cloud/account';
import { forgetGroups } from '@/cloud/group';
import { forgetSentProfile, sync } from '@/cloud/sync';
import { isDemo } from '@/db/demoMode';
import { receiveNudges } from '@/notifications/push';
import { useNotificationAccess } from '@/notifications/setup';
import { useSession } from '@/stores/session';

/**
 * Keeps your account up to date in the background: when you sign in, open the app or finish a
 * workout. Runs once, around the whole app. Nothing ever waits for it.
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
      if (state === 'active') sync();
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
    }
    // Not while you train: the logger comes first.
    if (userId && !training) sync();
  }, [status, userId, validUntil, training]);

  useEffect(() => {
    if (userId && allowed && !isDemo) receiveNudges();
  }, [userId, allowed]);
}
