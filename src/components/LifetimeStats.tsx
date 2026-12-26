import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { RankPicture } from '@/components/RankPicture';
import { FlameIcon } from '@/components/SolidIcons';
import type { Lifetime } from '@/db/profile';
import { formatHours } from '@/lib/date';
import { formatShort } from '@/lib/format';
import type { Rank } from '@/lib/ranks';
import { toUnits } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { colors, radius, spacing } from '@/theme';

type LifetimeStatsProps = { lifetime: Lifetime; bestStreak: number; rank: Rank };

/** Everything you did since your first workout, and your rank. */
export function LifetimeStats({ lifetime, bestStreak, rank }: LifetimeStatsProps) {
  const units = useUnits();
  const { workouts, durationMs, volume, records } = lifetime;

  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Stat label="Best streak" value={formatShort(bestStreak)} flame />
        <View style={styles.line} />
        <Stat label="Workouts" value={formatShort(workouts)} />
        <View style={styles.line} />
        <View accessible aria-label={`Rank: ${rank.name}`} style={styles.stat}>
          <View style={styles.rank}>
            <RankPicture id={rank.id} size={RANK_SIZE} />
          </View>
          <AppText variant="tag" color="info">
            {rank.name}
          </AppText>
        </View>
      </View>
      <View style={styles.row}>
        <Stat label={`Volume (${units})`} value={formatShort(toUnits(volume, units))} />
        <View style={styles.line} />
        <Stat label="Hours" value={formatHours(durationMs)} />
        <View style={styles.line} />
        <Stat label="PRs" value={formatShort(records)} />
      </View>
    </Card>
  );
}

type StatProps = { label: string; value: string; flame?: boolean };

function Stat({ label, value, flame = false }: StatProps) {
  return (
    <View accessible aria-label={`${label}: ${value}`} style={styles.stat}>
      <View style={styles.value}>
        {flame ? (
          <View style={styles.circle}>
            <FlameIcon size={ICON_SIZE} color={colors.flame} />
          </View>
        ) : null}
        <AppText variant="stat" maxFontSizeMultiplier={1.3}>
          {value}
        </AppText>
      </View>
      <AppText variant="tag" color="textSecondary">
        {label}
      </AppText>
    </View>
  );
}

const CIRCLE_SIZE = 24;
const ICON_SIZE = 16;
const RANK_SIZE = 40;

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    // The three columns share the whole width.
    paddingHorizontal: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    width: 1,
    height: 40,
    backgroundColor: colors.border,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  /** Taller than the numbers next to it, without making the row higher */
  rank: {
    marginVertical: -7,
  },
  value: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.flameFaint,
  },
});
