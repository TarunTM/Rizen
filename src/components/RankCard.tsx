import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { RankPicture } from '@/components/RankPicture';
import { XPBar } from '@/components/XPBar';
import type { Rank } from '@/lib/ranks';
import { glass, spacing } from '@/theme';

type RankCardProps = {
  seasonXp: number;
  /** Null until your first workout unlocks one */
  rank: Rank | null;
  onPress: () => void;
};

/** Your rank of this season, and how far the next one is. */
export function RankCard({ seasonXp, rank, onPress }: RankCardProps) {
  const title = rank ? rank.name : 'Do a workout to unlock your rank';
  const picture = rank?.tier === 'elite' ? ELITE_SIZE : PICTURE_SIZE;

  return (
    <Pressable
      role="button"
      aria-label={`${title}. ${seasonXp} XP this season. How XP and ranks work.`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={{ margin: (PICTURE_SPACE - picture) / 2 }}>
        <RankPicture tier={rank?.tier ?? 'iron'} size={picture} locked={!rank} />
      </View>
      <View style={styles.main}>
        <AppText variant={rank ? 'title' : 'cardTitle'}>{title}</AppText>
        <XPBar seasonXp={seasonXp} />
      </View>
    </Pressable>
  );
}

/** The pictures have empty space around the emblem, so they are bigger than their place. */
const PICTURE_SPACE = 72;
const PICTURE_SIZE = 88;
/** This one has wings, which would touch the text. */
const ELITE_SIZE = 76;

const styles = StyleSheet.create({
  card: {
    ...glass.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: spacing.md,
  },
  main: {
    flex: 1,
    gap: 7,
  },
  pressed: {
    opacity: 0.7,
  },
});
