import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import type { WeekGoal } from '@/db/schedule';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { levelOf } from '@/lib/xp';
import { spacing } from '@/theme';

type SummaryProgressProps = {
  /** Everything you earned so far, with this workout */
  lifetimeXp: number;
  /** What this workout added to it */
  earned: number;
  week: WeekGoal;
};

/** Where this workout brings you: your level, and the goal of the week. */
export function SummaryProgress({ lifetimeXp, earned, week }: SummaryProgressProps) {
  const { level, xp, target } = levelOf(lifetimeXp);
  const isNewLevel = level > levelOf(lifetimeXp - earned).level;

  return (
    <Card outlined style={styles.card}>
      <Row
        label={isNewLevel ? `Level ${level} reached!` : `Level ${level}`}
        highlighted={isNewLevel}
        value={`${formatNumber(xp)} / ${formatNumber(target)} XP`}
        progress={toProgress(xp, target)}
      />
      <Row
        label="This week"
        value={`${week.done} / ${week.goal} workouts`}
        progress={toProgress(week.done, week.goal)}
      />
    </Card>
  );
}

type RowProps = { label: string; highlighted?: boolean; value: string; progress: number };

function Row({ label, highlighted = false, value, progress }: RowProps) {
  return (
    <View accessible style={styles.row}>
      <View style={styles.text}>
        <AppText
          variant="rowTitle"
          color={highlighted ? 'progress' : 'text'}
          style={styles.label}
        >
          {label}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {value}
        </AppText>
      </View>
      <ProgressBar progress={progress} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  row: {
    gap: spacing.sm,
  },
  text: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  label: {
    flex: 1,
  },
});
