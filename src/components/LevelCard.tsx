import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { ProgressRing } from '@/components/ProgressRing';
import { RankPicture } from '@/components/RankPicture';
import { XPBar } from '@/components/XPBar';
import type { Rank } from '@/lib/ranks';
import { levelOf } from '@/lib/xp';
import { colors, radius, spacing } from '@/theme';

type LevelCardProps = {
  lifetimeXp: number;
  /** Null until your first workout unlocks one */
  rank: Rank | null;
  onPress: () => void;
};

/** Your level, your rank, and how far the next level is. */
export function LevelCard({ lifetimeXp, rank, onPress }: LevelCardProps) {
  const { level, xp, target } = levelOf(lifetimeXp);
  const title = rank ? rank.name : 'Do a workout to unlock your rank';

  return (
    <Pressable
      role="button"
      aria-label={`${title}. Level ${level}, ${xp} of ${target} XP. How XP works.`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <ProgressRing value={xp} max={target} label={`Level ${level}`}>
        <AppText
          variant="ringLabel"
          color="textSecondary"
          maxFontSizeMultiplier={1.2}
          style={styles.level}
        >
          LEVEL
        </AppText>
        <AppText variant="stat" maxFontSizeMultiplier={1.2}>
          {level}
        </AppText>
      </ProgressRing>
      <View style={styles.main}>
        <AppText variant="cardTitle">{title}</AppText>
        <XPBar xp={xp} target={target} />
      </View>
      <View style={styles.rank}>
        <RankPicture id={rank?.id ?? 'iron'} size={RANK_SIZE} locked={!rank} />
      </View>
    </Pressable>
  );
}

const RANK_SIZE = 84;

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  level: {
    // Together these take away its own height, so the number is in the middle of the ring.
    marginTop: -4,
    marginBottom: -3,
  },
  main: {
    flex: 1,
    gap: 6,
  },
  rank: {
    // The picture has empty edges. They may reach into the space around it.
    margin: -(RANK_SIZE - 70) / 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
