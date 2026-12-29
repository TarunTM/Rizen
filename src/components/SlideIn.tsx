import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

type SlideInProps = {
  /** From the right (the next page), from the left (back), or without movement */
  from: 'right' | 'left' | 'here';
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Moves in once, when it appears. Give it a new `key` for the next page. */
export function SlideIn({ from, style, children }: SlideInProps) {
  const [entered] = useState(() => new Animated.Value(from === 'here' ? 1 : 0));

  useEffect(() => {
    const enter = Animated.timing(entered, {
      toValue: 1,
      duration: ENTERS_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    enter.start();
    return () => enter.stop();
  }, [entered]);

  const distance = from === 'left' ? -DISTANCE : DISTANCE;
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: entered,
          transform: [
            {
              translateX: entered.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const ENTERS_MS = 240;
const DISTANCE = 32;
