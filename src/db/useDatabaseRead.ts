import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/**
 * Reads from the database right away, and again each time the page comes back into view, so it
 * shows what you changed on another page.
 *
 * `read` must stay the same function between renders: define it outside the component, or wrap it
 * in useCallback.
 */
export function useDatabaseRead<T>(read: () => T): T {
  const [data, setData] = useState(read);
  useFocusEffect(useCallback(() => setData(read()), [read]));

  return data;
}
