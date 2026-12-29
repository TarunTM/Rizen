import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Some people get dizzy from movement and switch it off on their phone. Null for a moment, until
 * the phone has told us.
 */
export function useReducedMotion(): boolean | null {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    let ended = false;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (!ended) setReduced(value);
    });
    return () => {
      ended = true;
    };
  }, []);

  return reduced;
}
