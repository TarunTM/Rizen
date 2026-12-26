import { useId, useLayoutEffect, useRef } from 'react';
import {
  Pressable as NativePressable,
  type GestureResponderEvent,
  type PressableProps as NativePressableProps,
} from 'react-native';

import { isSecondTap, type Tap } from '@/lib/taps';

type PressableProps = NativePressableProps & {
  /**
   * For a button that you press several times in a row, such as +30s. Buttons with the same name
   * here count as one: you type faster than half a second per key.
   */
  repeat?: boolean | string;
};

/** The last tap that counted, anywhere in the app */
let last: Tap | null = null;

/**
 * Use this for everything you can tap, not the one from React Native. It adds one rule: a quick
 * second tap on the same spot doesn't count. Without it, tapping "Discard workout" twice also
 * pressed the button in the question that follows.
 */
export function Pressable({ repeat = false, onPress, onPressIn, ...props }: PressableProps) {
  const id = useId();
  const shownAt = useRef(0);

  useLayoutEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const press = (event: GestureResponderEvent, action: (event: GestureResponderEvent) => void) => {
    const { pageX: x, pageY: y, timestamp: touchedAt } = event.nativeEvent;
    const button = typeof repeat === 'string' ? repeat : id;
    const tap: Tap = { button, x, y, touchedAt, handledAt: Date.now() };
    if (isSecondTap(last, tap, { repeat: repeat !== false, shownAt: shownAt.current })) return;

    last = tap;
    action(event);
    // Saving can take a moment. Only after it you see that something happened.
    tap.handledAt = Date.now();
  };

  return (
    <NativePressable
      {...props}
      onPress={onPress && ((event) => press(event, onPress))}
      onPressIn={onPressIn && ((event) => press(event, onPressIn))}
    />
  );
}
