import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ProgressBar } from '@/components/ProgressBar';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { stepProgress } from '@/lib/ranks';
import { spacing } from '@/theme';

/** Bar with "250 / 350 XP" above it: how far you are in your rank. At the top it is full. */
export function XPBar({ seasonXp }: { seasonXp: number }) {
  const { xp, target } = stepProgress(seasonXp);
  const earned = formatNumber(target === null ? seasonXp : xp);
  const needed = target === null ? null : formatNumber(target);

  return (
    <View
      accessible
      role="progressbar"
      aria-label={needed ? 'XP to the next rank' : 'XP this season'}
      aria-valuemin={0}
      aria-valuemax={target ?? seasonXp}
      aria-valuenow={target === null ? seasonXp : xp}
      aria-valuetext={needed ? `${earned} of ${needed} XP` : `${earned} XP`}
      style={styles.container}
    >
      <View style={styles.numbers}>
        <AppText variant="bodyStrong">{earned}</AppText>
        <AppText variant="caption" color="textTertiary">
          {needed ? `/ ${needed} XP` : 'XP this season'}
        </AppText>
      </View>
      <ProgressBar progress={target === null ? 1 : toProgress(xp, target)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 7,
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
});
