import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import type { FullWorkout } from '@/db/workouts';
import { isLongEnough, MIN_MINUTES, MIN_SETS, sumXp, type XpPart } from '@/lib/xp';
import { colors, spacing } from '@/theme';

const REASONS: Record<XpPart['for'], string> = {
  planned: 'Planned workout',
  unplanned: 'Unplanned workout',
  comeback: 'Comeback',
  records: 'New PRs',
  'weekly goal': 'Weekly goal reached',
};

/** What a workout earned, and what for. */
export function XpCard({ workout }: { workout: FullWorkout }) {
  const parts = workout.xpParts ?? [];
  if (parts.length === 0) {
    return (
      <Card>
        <AppText variant="cardTitle">Saved in your history</AppText>
        <AppText color="textSecondary">
          {isLongEnough({
            durationMs: +workout.endedAt! - +workout.startedAt,
            sets: workout.sets.length,
          })
            ? 'You already have all the XP there is for now. It still counts for your history and PRs.'
            : `From ${MIN_MINUTES} minutes and ${MIN_SETS} sets, a workout counts for your week and earns XP.`}
        </AppText>
      </Card>
    );
  }

  return (
    <Card style={styles.card}>
      <View accessible style={styles.total}>
        <AppText variant="display" color="progress">
          +{sumXp(parts)} XP
        </AppText>
        <AppText variant="caption" color="textTertiary">
          Earned this session
        </AppText>
      </View>
      <View style={styles.parts}>
        {parts.map((part) => (
          <View key={part.for} accessible style={styles.part}>
            <AppText color="textSecondary" style={styles.reason}>
              {REASONS[part.for]}
            </AppText>
            <AppText variant="bodyStrong">+{part.xp}</AppText>
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  total: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  parts: {
    gap: spacing.sm,
    paddingTop: spacing.ms,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  part: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
  reason: {
    flex: 1,
  },
});
