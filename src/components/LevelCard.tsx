import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ProgressRing } from '@/components/ProgressRing';
import { XPBar } from '@/components/XPBar';
import { formatNumber } from '@/lib/format';
import { levelOf } from '@/lib/xp';
import { spacing } from '@/theme';

/** Your level, and how far the next one is. */
export function LevelCard({ lifetimeXp }: { lifetimeXp: number }) {
  const { level, xp, target } = levelOf(lifetimeXp);

  return (
    <Card outlined style={styles.card}>
      <ProgressRing value={xp} max={target} label={`Level ${level}`}>
        <AppText variant="tag" color="textSecondary" maxFontSizeMultiplier={1.2}>
          LEVEL
        </AppText>
        <AppText variant="stat" maxFontSizeMultiplier={1.2}>
          {level}
        </AppText>
      </ProgressRing>
      <View style={styles.main}>
        <AppText variant="cardTitle">
          {formatNumber(target - xp)} XP to level {level + 1}
        </AppText>
        <XPBar xp={xp} target={target} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  main: {
    flex: 1,
    gap: spacing.sm,
  },
});
