import type { ComponentProps } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { colors } from '@/theme';

type LandscapeProps = {
  width: number;
  height: number;
  /** Where the hills begin, from the top, as a part of the height */
  horizon: number;
  /** The middle of the sun */
  sun: { x: number; y: number };
  sunSize?: number;
  /** Moves the sun with its light */
  sunStyle?: ComponentProps<typeof Animated.View>['style'];
  /** How bright the ring is */
  ringStyle?: ComponentProps<typeof Animated.Image>['style'];
};

/** Before sunrise: two hills, and our ring coming up behind them. */
export function Landscape({
  width,
  height,
  horizon,
  sun,
  sunSize = 128,
  sunStyle,
  ringStyle,
}: LandscapeProps) {
  const hill = (points: [number, number][]) =>
    // Every hill is one soft line through these points, as parts of the width and the height.
    points.reduce((path, [x, y], index) => {
      const [px, py] = points[index - 1] ?? [x, y];
      const middle = ((px + x) / 2) * width;
      return index === 0
        ? `M0 ${height} L${x * width} ${y * height}`
        : `${path} C${middle} ${py * height} ${middle} ${y * height} ${x * width} ${y * height}`;
    }, '') + ` L${width} ${height}Z`;

  return (
    <View aria-hidden style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, sunStyle]}>
        <Svg
          width={LIGHT * 2}
          height={LIGHT * 2}
          style={{ position: 'absolute', left: sun.x - LIGHT, top: sun.y - LIGHT }}
        >
          <Defs>
            <RadialGradient id="light">
              <Stop offset={0} stopColor={colors.sun} stopOpacity={0.26} />
              <Stop offset={0.45} stopColor={colors.sun} stopOpacity={0.09} />
              <Stop offset={1} stopColor={colors.sun} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={LIGHT} cy={LIGHT} r={LIGHT} fill="url(#light)" />
        </Svg>
        <Animated.Image
          source={require('../../assets/splash-icon.png')}
          fadeDuration={0}
          style={[
            styles.ring,
            {
              left: sun.x - sunSize / 2,
              top: sun.y - sunSize / 2,
              width: sunSize,
              height: sunSize,
            },
            ringStyle,
          ]}
        />
      </Animated.View>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path
          d={hill([
            [0, horizon + 0.03],
            [0.32, horizon - 0.06],
            [0.66, horizon + 0.05],
            [1, horizon - 0.03],
          ])}
          fill={colors.hillFar}
        />
        <Path
          d={hill([
            [0, horizon + 0.2],
            [0.4, horizon + 0.13],
            [0.72, horizon + 0.2],
            [1, horizon + 0.1],
          ])}
          fill={colors.hillNear}
        />
      </Svg>
    </View>
  );
}

/** How far the light of the sun reaches */
const LIGHT = 190;

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    opacity: 0.34,
  },
});
