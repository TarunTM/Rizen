import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius } from '@/theme';

/**
 * Grey shapes where the content will be, so nothing jumps when it arrives. They breathe, unless you
 * switched movement off on your phone. Put `SkeletonShape`s in it.
 */
export function Skeleton({ children, style, ...rest }: ViewProps) {
  const [light] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const breathe = Animated.loop(
      Animated.sequence(
        [0.45, 1].map((toValue) =>
          Animated.timing(light, { toValue, duration: 700, useNativeDriver: true }),
        ),
      ),
    );
    let ended = false;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (!ended && !still) breathe.start();
    });
    return () => {
      ended = true;
      breathe.stop();
    };
  }, [light]);

  return (
    <View role="progressbar" aria-label="Loading" accessible {...rest}>
      <Animated.View aria-hidden style={[style, { opacity: light }]}>
        {children}
      </Animated.View>
    </View>
  );
}

type SkeletonShapeProps = { width: number; height: number; round?: boolean };

export function SkeletonShape({ width, height, round = false }: SkeletonShapeProps) {
  return <View style={[styles.shape, round && styles.round, { width, height }]} />;
}

const styles = StyleSheet.create({
  shape: {
    maxWidth: '100%',
    borderRadius: radius.field,
    backgroundColor: colors.surface2,
  },
  round: {
    borderRadius: radius.full,
  },
});
