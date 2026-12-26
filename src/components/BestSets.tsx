import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ExerciseTile } from '@/components/ExerciseTile';
import { Pressable } from '@/components/Pressable';
import type { BestSet } from '@/db/history';
import { capitalize } from '@/lib/format';
import { formatEstimate, formatWeight } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { spacing } from '@/theme';

type BestSetsProps = {
  bestSets: BestSet[];
  /** With a line around the card, on a page you open from a tab */
  outlined?: boolean;
  /** Opens the workout where you did this set */
  onOpen: (workoutId: string) => void;
};

/** Your best set of each exercise, one line each. */
export function BestSets({ bestSets, outlined, onOpen }: BestSetsProps) {
  const units = useUnits();

  return (
    <Card outlined={outlined} style={styles.card}>
      {bestSets.map(({ exercise, set: { weight, reps }, oneRepMax, workoutId }) => (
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
              {oneRepMax === null
                ? capitalize(exercise.muscle)
                : `Est. 1-rep max ${formatEstimate(oneRepMax, units)}`}
            </AppText>
          </View>
          <View style={styles.best}>
            <AppText variant="statSmall" maxFontSizeMultiplier={1.4}>
              {weight === null ? reps : `${formatWeight(weight, units)} ${units}`}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {weight === null ? 'reps' : `× ${reps}`}
            </AppText>
          </View>
        </Pressable>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.ms,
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
  best: {
    alignItems: 'flex-end',
  },
  pressed: {
    opacity: 0.7,
  },
});
