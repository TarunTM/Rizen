import { useCallback, useEffect, useState } from 'react';

import { prepareDatabase } from '@/db/prepare';

/** Prepares the database when the app opens. If that fails, `retry` tries again. */
export function useDatabaseSetup() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  const prepare = useCallback(() => {
    setStatus('loading');
    prepareDatabase().then(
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
