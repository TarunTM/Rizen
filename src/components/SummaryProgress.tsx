import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import type { SeasonRank } from '@/db/rewards';
import type { WeekGoal } from '@/db/schedule';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { stepProgress } from '@/lib/ranks';
import { spacing } from '@/theme';

type SummaryProgressProps = {
  /** Your rank, with this workout */
  rank: SeasonRank['rank'];
  seasonXp: number;
  /** This workout brought you the rank. */
  isNew: boolean;
  week: WeekGoal;
};

/** Where this workout brings you: your rank, and the goal of the week. */
export function SummaryProgress({ rank, seasonXp, isNew, week }: SummaryProgressProps) {
  const { xp, target } = stepProgress(seasonXp);

  return (
    <Card style={styles.card}>
      {rank ? (
        <Row
          label={isNew ? `${rank.name} reached!` : rank.name}
          value={
            target === null
              ? `${formatNumber(seasonXp)} XP`
              : `${formatNumber(xp)} / ${formatNumber(target)} XP`
          }
          progress={target === null ? 1 : toProgress(xp, target)}
        />
      ) : null}
      <Row
        label="This week"
        value={`${week.done} / ${week.goal} workouts`}
        progress={toProgress(week.done, week.goal)}
      />
    </Card>
  );
}

type RowProps = { label: string; value: string; progress: number };

function Row({ label, value, progress }: RowProps) {
  return (
    <View accessible style={styles.row}>
      <View style={styles.text}>
        <AppText variant="rowTitle" style={styles.label}>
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
