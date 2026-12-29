import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

type RiseProps = {
  /** Its place in the row: they come up one after the other. */
  index: number;
  children: ReactNode;
};

/** Comes up out of the ground once. In place at once if you switched movement off on your phone. */
export function Rise({ index, children }: RiseProps) {
  const [risen] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const rise = Animated.timing(risen, {
      toValue: 1,
      duration: RISES_MS,
      delay: Math.min(index, MOST_STEPS) * STEP_MS,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    });
    let ended = false;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (ended) return;
      if (still) risen.setValue(1);
      else rise.start();
    });
    return () => {
      ended = true;
      rise.stop();
    };
  }, [index, risen]);

  return (
    <Animated.View
      style={{
        opacity: risen.interpolate({
          inputRange: [0, 0.4],
          outputRange: [0, 1],
          extrapolate: 'clamp',
        }),
        transform: [
          { translateY: risen.interpolate({ inputRange: [0, 1], outputRange: [FROM_BELOW, 0] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

const RISES_MS = 420;
const STEP_MS = 45;
/** With ten people the last one shouldn't wait for all the others. */
const MOST_STEPS = 5;
const FROM_BELOW = 90;
