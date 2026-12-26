import Ellipsis from 'lucide-react-native/icons/ellipsis';
import Minus from 'lucide-react-native/icons/minus';
import PenLine from 'lucide-react-native/icons/pen-line';
import Plus from 'lucide-react-native/icons/plus';
import { memo, useRef } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/AppText';
import { ExerciseTile } from '@/components/ExerciseTile';
import { NumberField } from '@/components/NumberField';
import { Pressable } from '@/components/Pressable';
import { addSet, changeSet, MAX_SETS, removeSet, type DraftExercise } from '@/lib/planDraft';
import { formatRest } from '@/lib/sets';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

type SetsCardProps = {
  item: DraftExercise;
  onChange: (exerciseId: string, change: (item: DraftExercise) => DraftExercise) => void;
  onOpen: (exerciseId: string) => void;
  onMenu: (item: DraftExercise) => void;
  onRest: (item: DraftExercise) => void;
};

/**
 * One exercise of a day with a row for each set.
 * `memo`: while you type in one card, the others don't have to redraw.
 */
export const SetsCard = memo(function SetsCard({
  item,
  onChange,
  onOpen,
  onMenu,
  onRest,
}: SetsCardProps) {
  const { exercise, sets, restSec } = item;
  const units = useUnits();
  // Reps and weight of set 1, then of set 2, and so on. The "next" key walks through them.
  const fields = useRef<(TextInputInstance | null)[]>([]);
  const focusField = (index: number) => () => fields.current[index]?.focus();

  const bodyweight = exercise.equipment === 'bodyweight';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable
          role="button"
          onPress={() => onOpen(exercise.id)}
          style={({ pressed }) => [styles.name, pressed && styles.pressed]}
        >
          <ExerciseTile exercise={exercise} small />
          <AppText variant="cardTitle" numberOfLines={2} style={styles.nameText}>
            {exercise.name}
          </AppText>
        </Pressable>
        <Pressable
          role="button"
          aria-label={`More for ${exercise.name}`}
          onPress={() => onMenu(item)}
          style={({ pressed }) => [styles.menu, pressed && styles.pressed]}
        >
          <Ellipsis size={size.iconMedium} color={colors.textTertiary} />
        </Pressable>
      </View>

      <View style={styles.columns}>
        <ColumnName style={styles.setColumn}>SET</ColumnName>
        <ColumnName style={styles.repsColumn}>REPS</ColumnName>
        <ColumnName style={styles.weightColumn}>WEIGHT</ColumnName>
        <View style={styles.removeColumn} />
      </View>

      {sets.map((set, index) => (
        // Sets have no id and no order of their own: the first row is always set 1.
        <View key={index} style={styles.row}>
          <AppText variant="rowTitle" style={[styles.setColumn, styles.centered]}>
            {index + 1}
          </AppText>
          <View style={styles.repsColumn}>
            <NumberField
              kind="reps"
              label={`Set ${index + 1}, reps`}
              value={set.reps}
              onChange={(reps) => onChange(exercise.id, (old) => changeSet(old, index, { reps }))}
              ref={(field) => {
                fields.current[index * 2] = field;
              }}
              onNext={focusField(index * 2 + 1)}
            />
          </View>
          <View style={styles.weightColumn}>
            <NumberField
              kind="weight"
              label={`Set ${index + 1}, weight in ${units}`}
              // BW: your own bodyweight. You can still type extra weight.
              placeholder={bodyweight ? 'BW' : units}
              placeholderColor={bodyweight ? 'primary' : 'textTertiary'}
              value={set.weight}
              onChange={(weight) =>
                onChange(exercise.id, (old) => changeSet(old, index, { weight }))
              }
              ref={(field) => {
                fields.current[index * 2 + 1] = field;
              }}
              onNext={index < sets.length - 1 ? focusField(index * 2 + 2) : undefined}
            />
          </View>
          <Pressable
            role="button"
            aria-label={`Remove set ${index + 1}`}
            aria-disabled={sets.length === 1}
            disabled={sets.length === 1}
            onPress={() => onChange(exercise.id, (old) => removeSet(old, index))}
            style={({ pressed }) => [
              styles.remove,
              sets.length === 1 && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.removeButton}>
              <Minus size={size.iconTiny} color={colors.textSecondary} />
            </View>
          </Pressable>
        </View>
      ))}

      {sets.length < MAX_SETS ? (
        <Pressable
          repeat
          role="button"
          onPress={() => onChange(exercise.id, addSet)}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Plus size={size.iconTiny} color={colors.primary} strokeWidth={2.5} />
          <AppText variant="chip" color="primary">
            Add set
          </AppText>
        </Pressable>
      ) : null}

      <View style={styles.divider} />

      <Pressable
        role="button"
        aria-label={`Rest ${formatRest(restSec)}. Change`}
        onPress={() => onRest(item)}
        style={({ pressed }) => [styles.action, pressed && styles.pressed]}
      >
        <PenLine size={size.iconTiny} color={colors.textTertiary} />
        <AppText color="textSecondary">Rest {formatRest(restSec)}</AppText>
      </Pressable>
    </View>
  );
});

function ColumnName({ children, style }: { children: string; style: object }) {
  return (
    // Every field already says which column it is in.
    <AppText aria-hidden variant="tag" color="textTertiary" style={[style, styles.centered]}>
      {children}
    </AppText>
  );
}

const REMOVE_WIDTH = 34;

const styles = StyleSheet.create({
  card: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    paddingHorizontal: 18,
    borderRadius: radius.cardLarge,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    flex: 1,
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nameText: {
    flex: 1,
  },
  menu: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    // Puts the three dots in line with the fields below.
    marginRight: (size.iconMedium - size.tapTarget) / 2,
  },
  columns: {
    flexDirection: 'row',
    gap: spacing.ms,
    paddingTop: 6,
    paddingBottom: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  // The widths are Figma's. The two fields grow with the screen.
  setColumn: {
    width: 28,
  },
  repsColumn: {
    flex: 95,
  },
  weightColumn: {
    flex: 121,
  },
  removeColumn: {
    width: REMOVE_WIDTH,
  },
  centered: {
    textAlign: 'center',
  },
  remove: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    // The invisible frame may overlap the space around the button.
    marginHorizontal: (REMOVE_WIDTH - size.tapTarget) / 2,
  },
  removeButton: {
    width: REMOVE_WIDTH,
    height: size.fieldHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  action: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
});
