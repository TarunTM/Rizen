import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useAccount } from '@/cloud/account';
import { loadGroups } from '@/cloud/group';

/**
 * Loads your groups each time you open the page, and when the server is there again: your friends
 * may have trained. Also gives what a page needs to be pulled down.
 */
export function useFreshGroups() {
  const { userId, validUntil } = useAccount();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (userId) loadGroups();
    }, [userId, validUntil]),
  );

  const refresh = async () => {
    setRefreshing(true);
    await loadGroups();
    setRefreshing(false);
  };

  return { refreshing, refresh: userId ? refresh : undefined };
}
