import { useCallback, useEffect, useState } from 'react';

import { prepareDatabase } from '@/db/prepare';
import { restoreSession } from '@/stores/session';
import { restoreUnits } from '@/stores/units';

/**
 * Prepares the database when the app opens and finds a workout you didn't finish. If that fails,
 * `retry` tries again.
 */
export function useDatabaseSetup() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const prepare = useCallback(() => {
    setStatus('loading');
    prepareDatabase()
      .then(() => {
        restoreUnits();
        restoreSession();
      })
      .then(
        () => setStatus('ready'),
        (error: unknown) => {
          console.error('Could not prepare the database:', error);
          setStatus('failed');
        },
      );
  }, []);

  useEffect(prepare, [prepare]);

  return { status, retry: prepare };
}
