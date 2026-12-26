import { ScrollView, StyleSheet } from 'react-native';

import { BadgePicture } from '@/components/BadgePicture';
import { Pressable } from '@/components/Pressable';
import type { BadgeStatus } from '@/db/rewards';
import { toProgress } from '@/lib/progress';
import { screenPadding, spacing } from '@/theme';

type BadgeRowProps = {
  badges: BadgeStatus[];
  /** Says more about one badge */
  onOpen: (badge: BadgeStatus) => void;
};

/** Your badges next to each other, then the ones to go. Runs off the edge: there are more. */
export function BadgeRow({ badges, onOpen }: BadgeRowProps) {
  const mine = badges.filter(({ unlockedAt }) => unlockedAt !== null);
  const toGo = badges.filter(({ unlockedAt }) => unlockedAt === null);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.row}
      contentContainerStyle={styles.content}
    >
      {[...mine, ...toGo].map((status) => (
        <Pressable
          key={status.badge.id}
          role="button"
          aria-label={`${status.badge.name}, ${status.unlockedAt ? 'yours' : 'not yet'}`}
          onPress={() => onOpen(status)}
          style={({ pressed }) => pressed && styles.pressed}
        >
          <BadgePicture
            id={status.badge.id}
            earned={status.unlockedAt !== null}
            progress={toProgress(status.done, status.badge.goal)}
          />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    marginHorizontal: -screenPadding.tab,
  },
  content: {
    gap: spacing.md,
    paddingHorizontal: screenPadding.tab,
  },
  pressed: {
    opacity: 0.7,
  },
});
