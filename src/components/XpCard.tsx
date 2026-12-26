import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { MIN_MINUTES, MIN_SETS, sumXp, type XpPart } from '@/lib/xp';
import { colors, spacing } from '@/theme';

const REASONS: Record<XpPart['for'], string> = {
  planned: 'Planned workout',
  unplanned: 'Unplanned workout',
  comeback: 'Comeback',
  records: 'New PRs',
  'weekly goal': 'Weekly goal reached',
};

/** What a workout earned, and what for. */
export function XpCard({ parts }: { parts: XpPart[] }) {
  if (parts.length === 0) {
    return (
      <Card outlined>
        <AppText variant="cardTitle">Saved, and it counts for your week</AppText>
        <AppText color="textSecondary">
          XP starts at {MIN_MINUTES} minutes and {MIN_SETS} sets.
        </AppText>
      </Card>
    );
  }

  return (
    <Card outlined style={styles.card}>
      <View accessible style={styles.total}>
        <AppText variant="display" color="progress">
          +{sumXp(parts)} XP
        </AppText>
        <AppText variant="label" color="textSecondary">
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
