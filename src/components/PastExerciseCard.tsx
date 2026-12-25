import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ExerciseTile } from '@/components/ExerciseTile';
import { Tag } from '@/components/Tag';
import type { LoggedExercise } from '@/db/workouts';
import { capitalize } from '@/lib/format';
import { describeRecord } from '@/lib/pr';
import { formatSet } from '@/lib/sets';
import { useUnits } from '@/stores/units';
import { size, spacing } from '@/theme';

/** One exercise of a past workout, with every set you did. */
export function PastExerciseCard({ item }: { item: LoggedExercise }) {
  const units = useUnits();
  const { exercise, sets, records, firstTime } = item;

  return (
    <Card outlined>
      <View style={styles.header}>
        <ExerciseTile exercise={exercise} />
        <View style={styles.text}>
          <AppText variant="rowTitle">{exercise.name}</AppText>
          <AppText variant="caption" color="textSecondary">
            {capitalize(exercise.muscle)}
            {firstTime ? ' · First time' : ''}
          </AppText>
        </View>
        {records.length > 0 ? <Tag label="PR" variant="record" /> : null}
      </View>

      <View>
        {sets.map((set, index) => (
          <View key={index} accessible style={styles.set}>
            <AppText variant="bodyStrong" color="textSecondary" style={styles.number}>
              {index + 1}
            </AppText>
            <AppText variant="bodyStrong">{formatSet(set, units)}</AppText>
          </View>
        ))}
      </View>

      {records.length > 0 ? (
        <View>
          {records.map((record) => (
            <AppText key={record.kind} variant="caption" color="amber">
              {describeRecord(record, units)}
            </AppText>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  set: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingVertical: 6,
  },
  // As wide as the picture above it, so the sets line up with the name.
  number: {
    width: size.tile,
    textAlign: 'center',
  },
});
