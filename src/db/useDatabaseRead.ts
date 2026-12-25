import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Reads from the database right away, and again each time the page comes back into view, so it
 * shows what you changed on another page. Also when you return to the app: it may be the next day.
 *
 * `read` must stay the same function between renders: define it outside the component, or wrap it
 * in useCallback.
 */
export function useDatabaseRead<T>(read: () => T): T {
  const [{ data, from }, setResult] = useState(() => ({ data: read(), from: read }));

  // Now it should read something else, such as another month. Don't show the old one for a moment.
  if (from !== read) setResult({ data: read(), from: read });

  useFocusEffect(
    useCallback(() => {
      const refresh = () => setResult({ data: read(), from: read });
      refresh();
      const listener = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => listener.remove();
    }, [read]),
  );

  return data;
}
