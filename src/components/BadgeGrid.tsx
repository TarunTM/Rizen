import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgePicture } from '@/components/BadgePicture';
import { Pressable } from '@/components/Pressable';
import type { BadgeStatus } from '@/db/rewards';
import { toProgress } from '@/lib/progress';
import { spacing } from '@/theme';

type BadgeGridProps = {
  badges: BadgeStatus[];
  /** Says more about one badge */
  onOpen: (badge: BadgeStatus) => void;
};

/** All badges: yours in colour, the others grey with how far you are. */
export function BadgeGrid({ badges, onOpen }: BadgeGridProps) {
  return (
    <View style={styles.grid}>
      {badges.map((status) => {
        const { badge, unlockedAt, done } = status;
        const progress =
          unlockedAt === null && badge.goal > 1 ? `${done} / ${badge.goal}` : undefined;

        return (
          <Pressable
            key={badge.id}
            role="button"
            aria-label={`${badge.name}, ${progress ?? (unlockedAt ? 'yours' : 'not yet')}`}
            onPress={() => onOpen(status)}
            style={({ pressed }) => [styles.badge, pressed && styles.pressed]}
          >
            <BadgePicture
              id={badge.id}
              earned={unlockedAt !== null}
              progress={toProgress(done, badge.goal)}
            />
            <View>
              <AppText
                variant="captionStrong"
                color={unlockedAt ? 'text' : 'textSecondary'}
                style={styles.centered}
              >
                {badge.name}
              </AppText>
              {progress ? (
                <AppText variant="caption" color="textSecondary" style={styles.centered}>
                  {progress}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: spacing.md,
    // The space around the outer names may reach a little into the edge of the page.
    marginHorizontal: -spacing.xs,
  },
  badge: {
    width: '25%',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 2,
  },
  centered: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
