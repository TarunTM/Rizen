import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Tag } from '@/components/Tag';
import type { LoggedExercise } from '@/db/workouts';
import { describeRecord } from '@/lib/pr';
import { formatSets } from '@/lib/sets';
import { useUnits } from '@/stores/units';
import { colors, size, spacing } from '@/theme';

/** What you did, one exercise per line, with the records you broke. */
export function LoggedExercises({ exercises }: { exercises: LoggedExercise[] }) {
  const units = useUnits();

  return (
    <View style={styles.list}>
      {exercises.map(({ exercise, sets, records, firstTime }) => (
        <View key={exercise.id} style={styles.row}>
          <Check
            size={size.iconSmall}
            color={colors.progress}
            strokeWidth={2.5}
            style={styles.check}
          />
          <View style={styles.text}>
            <AppText variant="bodyStrong">{exercise.name}</AppText>
            <AppText variant="caption" color="textSecondary">
              {formatSets(sets, units)}
              {firstTime ? ' · First time' : ''}
            </AppText>
            {records.map((record) => (
              <AppText key={record.kind} variant="caption" color="amber">
                {describeRecord(record, units)}
              </AppText>
            ))}
          </View>
          {records.length > 0 ? <Tag label="PR" variant="record" /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.ms,
  },
  check: {
    // Lines it up with the name.
    marginTop: -1,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
});
