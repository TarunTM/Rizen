import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { toPercent, toProgress } from '@/lib/progress';
import { colors, type ColorToken, type TextVariant } from '@/theme';

const SIZES = {
  small: { diameter: 72, stroke: 8, text: 'bodyStrong' },
  large: { diameter: 120, stroke: 12, text: 'stat' },
} as const satisfies Record<string, { diameter: number; stroke: number; text: TextVariant }>;

type ProgressRingProps = {
  value: number;
  max: number;
  /** What the ring measures. Screen readers say it, for example "Weekly goal". */
  label: string;
  size?: keyof typeof SIZES;
  color?: ColorToken;
  /** In the middle, instead of the percentage */
  children?: ReactNode;
};

export function ProgressRing({
  value,
  max,
  label,
  size = 'small',
  color = 'primary',
  children,
}: ProgressRingProps) {
  const { diameter, stroke, text } = SIZES[size];
  const progress = toProgress(value, max);
  const percent = toPercent(progress);

  const center = diameter / 2;
  const ringRadius = (diameter - stroke) / 2;
  const circumference = 2 * Math.PI * ringRadius;

  return (
    <View
      accessible
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      style={[styles.frame, { width: diameter, height: diameter }]}
    >
      <Svg width={diameter} height={diameter} style={StyleSheet.absoluteFill}>
        <Circle
          cx={center}
          cy={center}
          r={ringRadius}
          stroke={colors.surface2}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={center}
          cy={center}
          r={ringRadius}
          stroke={colors[color]}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          // Circles start at 3 o'clock. Turn it back to start at 12.
          transform={`rotate(-90 ${center} ${center})`}
          fill="none"
        />
      </Svg>
      {children ?? (
        <AppText variant={text} maxFontSizeMultiplier={1.2}>
          {percent}%
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
