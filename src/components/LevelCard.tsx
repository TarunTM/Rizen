import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgePicture } from '@/components/BadgePicture';
import { Pressable } from '@/components/Pressable';
import { ProgressRing } from '@/components/ProgressRing';
import { XPBar } from '@/components/XPBar';
import type { BadgeStatus } from '@/db/rewards';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { levelOf } from '@/lib/xp';
import { colors, radius, spacing } from '@/theme';

type LevelCardProps = {
  lifetimeXp: number;
  /** Your newest badge, or the first one you can earn */
  badge?: BadgeStatus;
  onPress: () => void;
};

/** Your level, how far the next one is, and a badge. */
export function LevelCard({ lifetimeXp, badge, onPress }: LevelCardProps) {
  const { level, xp, target } = levelOf(lifetimeXp);
  const toGo = `${formatNumber(target - xp)} XP to level ${level + 1}`;

  return (
    <Pressable
      role="button"
      aria-label={`Level ${level}. ${toGo}. Open profile.`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <ProgressRing value={xp} max={target} label={`Level ${level}`}>
        <AppText variant="tag" color="textSecondary" maxFontSizeMultiplier={1.2}>
          LEVEL
        </AppText>
        <AppText variant="stat" maxFontSizeMultiplier={1.2}>
          {level}
        </AppText>
      </ProgressRing>
      <View style={styles.main}>
        <AppText variant="cardTitle">{toGo}</AppText>
        <XPBar xp={xp} target={target} />
      </View>
      {badge ? (
        <BadgePicture
          id={badge.badge.id}
          earned={badge.unlockedAt !== null}
          progress={toProgress(badge.done, badge.badge.goal)}
          size={BADGE_SIZE}
        />
      ) : null}
    </Pressable>
  );
}

const BADGE_SIZE = 70;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  main: {
    flex: 1,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
