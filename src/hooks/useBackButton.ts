import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/** While `active`, Android's back button (or swipe) does this instead of leaving the page. */
export function useBackButton(active: boolean, onBack: () => void) {
  useEffect(() => {
    if (!active) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => listener.remove();
  }, [active, onBack]);
}
