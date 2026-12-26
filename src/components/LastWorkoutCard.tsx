import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { MusclePicture } from '@/components/PlanPicture';
import { Pressable } from '@/components/Pressable';
import type { WorkoutSummary } from '@/db/history';
import { formatClock, formatPastDay, formatTime, type Day } from '@/lib/date';
import { capitalize, formatNumber } from '@/lib/format';
import type { Muscle } from '@/lib/muscles';
import { formatVolume, toUnits } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

type LastWorkoutCardProps = {
  workout: WorkoutSummary;
  /** The one with the most sets first */
  muscles: Muscle[];
  /** The same day of your plan, the time before */
  before?: WorkoutSummary;
  today: Day;
  onPress: () => void;
};

/** Your last workout in numbers, next to the time before. */
export function LastWorkoutCard({
  workout,
  muscles,
  before,
  today,
  onPress,
}: LastWorkoutCardProps) {
  const units = useUnits();
  const { name, date, startedAt, endedAt, volume, sets, xp } = workout;
  const duration = (endedAt ?? startedAt).getTime() - startedAt.getTime();
  const trained = muscles.slice(0, 2).map(capitalize).join(' & ');

  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <MusclePicture muscles={muscles} style={styles.picture} />
        <View style={styles.text}>
          <AppText variant="cardTitle" numberOfLines={2}>
            {name}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {[trained, `${formatPastDay(date, today)}, ${formatTime(startedAt)}`]
              .filter(Boolean)
              .join(' · ')}
          </AppText>
        </View>
        <ChevronRight size={size.iconMedium} color={colors.textTertiary} />
      </View>

      <View style={styles.numbers}>
        <Fact label="Time" value={formatClock(duration)} />
        <Fact label={`Volume (${units})`} value={formatNumber(toUnits(volume, units))} />
        <Fact label="Sets" value={String(sets)} />
        <Fact label="XP" value={xp > 0 ? `+${xp}` : '0'} />
      </View>

      {before ? <Comparison volume={volume} before={before.volume} /> : null}
    </Pressable>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <AppText variant="statSmall" maxFontSizeMultiplier={1.4}>
        {value}
      </AppText>
      <AppText variant="tag" color="textSecondary" style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

/** More is worth a cheer. Less is just a number: a lighter day is fine. */
function Comparison({ volume, before }: { volume: number; before: number }) {
  const units = useUnits();
  if (before === 0) return null;
  const more = volume - before;
  return Math.round(toUnits(more, units)) > 0 ? (
    <AppText variant="captionStrong" color="primary">
      {formatVolume(more, units)} more than last time
    </AppText>
  ) : (
    <AppText variant="caption" color="textSecondary">
      Last time: {formatVolume(before, units)}
    </AppText>
  );
}

const PICTURE_SIZE = 50;

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.cardLarge,
    backgroundColor: colors.surface,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  picture: {
    width: PICTURE_SIZE,
    height: PICTURE_SIZE,
    borderRadius: radius.option,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  numbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginHorizontal: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  fact: {
    gap: spacing.xs,
  },
  label: {
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
  pressed: {
    opacity: 0.7,
  },
});
