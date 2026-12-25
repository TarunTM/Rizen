import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/theme';

/** Lime bar on a dark track. `progress` goes from 0 to 1. Put a text with the numbers next to it. */
export function ProgressBar({ progress }: { progress: number }) {
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${progress * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: spacing.sm,
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
