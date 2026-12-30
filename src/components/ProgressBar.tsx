import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing, type ColorToken } from '@/theme';

type ProgressBarProps = {
  /** From 0 to 1. Put a text with the numbers next to it. */
  progress: number;
  color?: ColorToken;
  /** A line across the whole screen instead of a bar */
  thin?: boolean;
};

/** Bar on a dark track, in the colour of progress unless you say otherwise. */
export function ProgressBar({ progress, color = 'progress', thin = false }: ProgressBarProps) {
  return (
    <View style={[styles.track, thin && styles.thin]}>
      <View
        style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: colors[color] }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: spacing.sm,
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.progressFill,
  },
  thin: {
    height: 3,
    borderRadius: 0,
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});
