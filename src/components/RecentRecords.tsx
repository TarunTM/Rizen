import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ExerciseTile } from '@/components/ExerciseTile';
import { Pressable } from '@/components/Pressable';
import { Tag } from '@/components/Tag';
import type { RecentRecord } from '@/db/history';
import { formatPastDay, type Day } from '@/lib/date';
import { formatSet } from '@/lib/sets';
import { useUnits } from '@/stores/units';
import { colors, radius, spacing } from '@/theme';

type RecentRecordsProps = {
  records: RecentRecord[];
  today: Day;
  /** Opens the workout with this record */
  onOpen: (workoutId: string) => void;
};

/** Your latest personal records, one line each. */
export function RecentRecords({ records, today, onOpen }: RecentRecordsProps) {
  const units = useUnits();

  return (
    <View style={styles.card}>
      {records.map(({ exercise, set, date, workoutId }) => (
        <Pressable
          key={exercise.id}
          role="button"
          onPress={() => onOpen(workoutId)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <ExerciseTile exercise={exercise} />
          <View style={styles.text}>
            <AppText variant="rowTitle" numberOfLines={2}>
              {exercise.name}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {formatSet(set, units)} · {formatPastDay(date, today)}
            </AppText>
          </View>
          <Tag label="PR" variant="record" />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.ms,
    padding: spacing.md,
    borderRadius: radius.cardLarge,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
