import Check from 'lucide-react-native/icons/check';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ExerciseTile } from '@/components/ExerciseTile';
import { useKeepInView } from '@/components/KeepInView';
import { LoggerColumns, LoggerSetRow } from '@/components/LoggerSetRow';
import { Pressable } from '@/components/Pressable';
import { plural } from '@/lib/format';
import {
  canRemoveSet,
  isDone,
  MAX_SETS,
  removeSet,
  type SessionExercise,
} from '@/lib/session';
import { formatRest, formatSets } from '@/lib/sets';
import { closeKeypad, openExercise } from '@/stores/logger';
import { addOneSet, changeSession } from '@/stores/session';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

type LoggerExerciseProps = {
  item: SessionExercise;
  open: boolean;
  onMenu: (exerciseId: string) => void;
};

/** One exercise: a single line, or all its sets when it is open. `memo`: the others stay as they are. */
export const LoggerExercise = memo(function LoggerExercise({
  item,
  open,
  onMenu,
}: LoggerExerciseProps) {
  const { exercise, sets, restSec, lastTime } = item;
  const done = sets.filter(isDone);
  const finished = done.length === sets.length;
  const currentIndex = sets.findIndex((set) => !isDone(set));
  const ref = useKeepInView(open);
  const units = useUnits();

  if (!open) {
    const summary =
      finished || done.length === 0
        ? formatSets(finished ? done : sets, units)
        : `${done.length} of ${plural(sets.length, 'set')} done`;

    return (
      <Pressable
        role="button"
        aria-expanded={false}
        aria-label={`${exercise.name}, ${finished ? 'done' : summary}`}
        onPress={() => openExercise(exercise.id)}
        style={({ pressed }) => [styles.card, styles.closed, pressed && styles.pressed]}
      >
        <ExerciseTile exercise={exercise} />
        <View style={styles.text}>
          <AppText variant="rowTitle" numberOfLines={2}>
            {exercise.name}
          </AppText>
          <AppText variant="caption" color={finished ? 'progress' : 'textSecondary'}>
            {summary}
          </AppText>
        </View>
        {finished ? (
          <View style={styles.finished}>
            <Check size={size.iconTiny} color={colors.onPrimary} strokeWidth={3} />
          </View>
        ) : (
          <ChevronDown size={size.iconMedium} color={colors.textTertiary} />
        )}
      </Pressable>
    );
  }

  const add = () => {
    closeKeypad();
    addOneSet(exercise.id);
  };

  const remove = () => {
    closeKeypad();
    changeSession((session) => removeSet(session, exercise.id));
  };

  return (
    <View ref={ref} style={[styles.card, styles.openCard]}>
      <View style={styles.header}>
        <ExerciseTile exercise={exercise} />
        <View style={styles.text}>
          <AppText variant="cardTitle" role="heading" numberOfLines={2}>
            {exercise.name}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            Rest {formatRest(restSec)}
          </AppText>
        </View>
        <Pressable
          role="button"
          aria-label={`More for ${exercise.name}`}
          onPress={() => onMenu(exercise.id)}
          style={({ pressed }) => [styles.menu, pressed && styles.pressed]}
        >
          <Ellipsis size={size.iconMedium} color={colors.textSecondary} />
        </Pressable>
      </View>

      <LoggerColumns />
      <View>
        {sets.map((set, index) => (
          <LoggerSetRow
            key={set.id}
            number={index + 1}
            set={set}
            lastTime={lastTime[index]}
            bodyweight={exercise.equipment === 'bodyweight'}
            current={index === currentIndex}
          />
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable
          repeat
          role="button"
          aria-disabled={sets.length >= MAX_SETS}
          disabled={sets.length >= MAX_SETS}
          onPress={add}
          style={({ pressed }) => [
            styles.action,
            sets.length >= MAX_SETS && styles.disabled,
            pressed && styles.pressed,
          ]}
        >
          <Plus size={size.iconTiny} color={colors.text} strokeWidth={2.5} />
          <AppText variant="bodyStrong">Add Set</AppText>
        </Pressable>
        {canRemoveSet(item) ? (
          <Pressable
            repeat
            role="button"
            onPress={remove}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Minus size={size.iconTiny} color={colors.textSecondary} strokeWidth={2.5} />
            <AppText variant="bodyStrong" color="textSecondary">
              Remove Set
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
});

const FINISHED_SIZE = 24;

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.cardLarge,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  closed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    padding: spacing.ms,
    paddingRight: spacing.md,
  },
  openCard: {
    gap: spacing.xs,
    paddingTop: spacing.ms,
    paddingBottom: spacing.xs,
    // The rows add the same again inside, so their highlight can reach further out.
    paddingHorizontal: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingLeft: spacing.sm,
    paddingBottom: spacing.xs,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  menu: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finished: {
    width: FINISHED_SIZE,
    height: FINISHED_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.progress,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.sm,
  },
  action: {
    flex: 1,
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.option,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
});
