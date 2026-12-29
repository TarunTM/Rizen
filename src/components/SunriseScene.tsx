import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Landscape } from '@/components/Landscape';
import { gradients } from '@/theme';

type SunriseSceneProps = {
  height: number;
  /** Up here stands something else. The sun stays below it, and gets smaller for that. */
  top: number;
  /** 0 to 1: how far the sun is up */
  progress: number;
  /** In place at once, for who switched movement off. Null: we don't know yet. */
  still: boolean | null;
};

/** The first questions: with every answer our ring climbs, until it stands above the hills. */
export function SunriseScene({ height, top, progress, still }: SunriseSceneProps) {
  const { width } = useWindowDimensions();
  const [risen] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (still === null) return;
    if (still) {
      risen.setValue(progress);
      return;
    }
    const rise = Animated.timing(risen, {
      toValue: progress,
      duration: RISES_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    rise.start();
    return () => rise.stop();
  }, [progress, risen, still]);

  const horizon = height * HORIZON;
  // Up: its lower edge just touches the hills. Down: only its upper edge looks over them.
  const sun = Math.min(BIGGEST_SUN, (horizon - top) / 0.96);
  const up = horizon - sun * 0.46;
  const down = horizon + sun * 0.3;

  return (
    <View style={[styles.scene, { height }]}>
      <Landscape
        width={width}
        height={height}
        horizon={HORIZON}
        sun={{ x: width / 2, y: up }}
        sunSize={sun}
        sunStyle={{
          transform: [
            {
              translateY: risen.interpolate({ inputRange: [0, 1], outputRange: [down - up, 0] }),
            },
          ],
        }}
        ringStyle={{
          opacity: risen.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
        }}
      />
      <View style={styles.ground} />
    </View>
  );
}

const RISES_MS = 700;
/** From the top, as a part of the height */
const HORIZON = 0.72;
const BIGGEST_SUN = 148;

const styles = StyleSheet.create({
  scene: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    backgroundImage: gradients.sky,
  },
  ground: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '34%',
    backgroundImage: gradients.ground,
  },
});
