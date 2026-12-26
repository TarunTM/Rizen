import Check from 'lucide-react-native/icons/check';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Plus from 'lucide-react-native/icons/plus';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ExerciseTile } from '@/components/ExerciseTile';
import { PillButton } from '@/components/PillButton';
import { Pressable } from '@/components/Pressable';
import type { Exercise } from '@/db/schema';
import { capitalize } from '@/lib/format';
import { colors, radius, size, spacing } from '@/theme';

type ExerciseRowProps = {
  exercise: Exercise;
  /** Opens the exercise */
  onPress: (exercise: Exercise) => void;
  /** Shows an Add button. Without it, the row has an arrow. */
  onToggle?: (exercise: Exercise) => void;
  /** Another word for "Add" */
  toggleLabel?: string;
  added?: boolean;
  /** Already in the workout: no button */
  taken?: boolean;
};

/** One exercise in a list. `memo`: while you add one, the other rows don't have to redraw. */
export const ExerciseRow = memo(function ExerciseRow({
  exercise,
  onPress,
  onToggle,
  toggleLabel = 'Add',
  added = false,
  taken = false,
}: ExerciseRowProps) {
  return (
    <View style={[styles.row, added && styles.added]}>
      <Pressable
        role="button"
        onPress={() => onPress(exercise)}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <ExerciseTile exercise={exercise} />
        <View style={styles.text}>
          <AppText variant="rowTitle" numberOfLines={2}>
            {exercise.name}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {capitalize(exercise.equipment)} · {capitalize(exercise.muscle)}
          </AppText>
        </View>
        {onToggle ? null : <ChevronRight size={size.iconMedium} color={colors.textTertiary} />}
      </Pressable>

      {taken ? (
        <AppText variant="caption" color="textSecondary">
          In workout
        </AppText>
      ) : onToggle ? (
        <PillButton
          label={added ? 'Added' : toggleLabel}
          icon={added ? Check : toggleLabel === 'Add' ? Plus : undefined}
          size="small"
          variant={added ? 'filled' : 'outline'}
          selected={added}
          aria-label={`${added ? 'Remove' : toggleLabel} ${exercise.name}`}
          onPress={() => onToggle(exercise)}
        />
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: spacing.ms,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  added: {
    borderColor: colors.primaryFaint,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    // The line around the row takes 1 on each side, so the row is 72 high as in Figma.
    paddingVertical: spacing.ms - 1,
    paddingLeft: spacing.ms - 1,
    paddingRight: spacing.sm,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
