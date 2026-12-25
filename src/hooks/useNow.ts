import { useEffect, useState } from 'react';

/** The current time, for a running clock. Use it in a small component: it redraws every time. */
export function useNow(everyMs = 1000): number {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);

  return now;
}
