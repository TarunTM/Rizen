import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ExerciseTile } from '@/components/ExerciseTile';
import { Pressable } from '@/components/Pressable';
import { Tag } from '@/components/Tag';
import type { FullPlan } from '@/db/plans';
import { formatRest, formatSets } from '@/lib/sets';
import { useUnits } from '@/stores/units';
import { size, spacing } from '@/theme';

type PlanDayCardProps = {
  day: FullPlan['days'][number];
  /** The day to do now */
  next: boolean;
  onOpenExercise: (exerciseId: string) => void;
};

/** One day of a plan with everything you do on it. */
export function PlanDayCard({ day, next, onOpenExercise }: PlanDayCardProps) {
  const units = useUnits();
  const number = `Day ${day.dayIndex + 1}`;

  return (
    <Card outlined>
      <View style={styles.header}>
        <View style={styles.title}>
          {day.name === number ? null : (
            <AppText variant="captionStrong" color="textSecondary">
              {number}
            </AppText>
          )}
          <AppText variant="cardTitle" role="heading">
            {day.name}
          </AppText>
        </View>
        {next ? <Tag label="NEXT" /> : null}
      </View>

      {day.exercises.length === 0 ? (
        <AppText color="textSecondary">No exercises yet</AppText>
      ) : (
        <View>
          {day.exercises.map(({ id, exercise, sets, restSec }) => (
            <Pressable
              key={id}
              role="button"
              onPress={() => onOpenExercise(exercise.id)}
              style={({ pressed }) => [styles.exercise, pressed && styles.pressed]}
            >
              <ExerciseTile exercise={exercise} small />
              <View style={styles.text}>
                <AppText variant="bodyStrong">{exercise.name}</AppText>
                <AppText variant="caption" color="textSecondary">
                  {formatSets(sets, units)} · Rest {formatRest(restSec)}
                </AppText>
              </View>
            </Pressable>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  title: {
    flex: 1,
    gap: 2,
  },
  exercise: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingVertical: spacing.xs,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
