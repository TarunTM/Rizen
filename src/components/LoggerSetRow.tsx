import Check from 'lucide-react-native/icons/check';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useKeepInView } from '@/components/KeepInView';
import { Pressable } from '@/components/Pressable';
import type { NumberKind } from '@/lib/keypad';
import type { LoggedSet } from '@/lib/pr';
import { isDone, type SessionSet } from '@/lib/session';
import { formatWeight, type Units } from '@/lib/units';
import { editField, pressCheck, useLogger } from '@/stores/logger';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

type LoggerSetRowProps = {
  number: number;
  set: SessionSet;
  /** The same set last time, if there was one */
  lastTime?: LoggedSet;
  bodyweight: boolean;
  /** The set to do now */
  current: boolean;
};

/** One set: what you did last time, weight, reps and the check. `memo`: only the changed row redraws. */
export const LoggerSetRow = memo(function LoggerSetRow({
  number,
  set,
  lastTime,
  bodyweight,
  current,
}: LoggerSetRowProps) {
  const units = useUnits();
  const done = isDone(set);
  const last = lastTime && describe(lastTime, units);
  // The keypad takes away room. The row you are typing in stays visible.
  const ref = useKeepInView(useLogger((state) => state.editing?.setId === set.id));

  return (
    <View ref={ref} style={[styles.row, current && styles.current]}>
      <View style={[styles.setColumn, styles.number]}>
        <AppText variant="bodyStrong" color="textSecondary" maxFontSizeMultiplier={1.3}>
          {number}
        </AppText>
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        numberOfLines={1}
        style={styles.lastColumn}
        aria-label={last ? `Last time ${last}` : 'No last time'}
      >
        {last ?? '–'}
      </AppText>

      <NumberCell
        set={set}
        field="weight"
        label={`Set ${number}, weight`}
        text={set.weight === null ? '' : formatWeight(set.weight, units)}
        // BW: only your own bodyweight. You can still add weight.
        placeholder={bodyweight ? 'BW' : units}
      />
      <NumberCell
        set={set}
        field="reps"
        label={`Set ${number}, reps`}
        text={String(set.reps)}
        placeholder=""
      />

      <Pressable
        role="checkbox"
        aria-checked={done}
        aria-label={`Set ${number} done`}
        onPress={() => pressCheck(set.id)}
        style={({ pressed }) => [styles.checkColumn, pressed && styles.pressed]}
      >
        <View style={[styles.check, current && styles.checkCurrent, done && styles.checkDone]}>
          {done || current ? (
            <Check
              size={size.iconSmall}
              color={done ? colors.onPrimary : colors.primary}
              strokeWidth={3}
            />
          ) : null}
        </View>
      </Pressable>
    </View>
  );
});

const describe = ({ weight, reps }: LoggedSet, units: Units) =>
  weight === null ? `${reps} reps` : `${formatWeight(weight, units)} × ${reps}`;

type NumberCellProps = {
  set: SessionSet;
  field: NumberKind;
  label: string;
  text: string;
  placeholder: string;
};

/** Opens the keypad for its number. While you type, it shows exactly what you typed. */
function NumberCell({ set, field, label, text, placeholder }: NumberCellProps) {
  const editing = useLogger((state) =>
    state.editing?.setId === set.id && state.editing.field === field ? state.editing : null,
  );
  const done = isDone(set);
  const shown = editing ? editing.text : text;

  return (
    <Pressable
      role="button"
      aria-label={`${label}: ${shown || 'empty'}`}
      aria-selected={editing !== null}
      onPress={() => editField(set.id, field)}
      style={field === 'weight' ? styles.weightColumn : styles.repsColumn}
    >
      <View style={[styles.field, done && styles.fieldDone, editing && styles.fieldEditing]}>
        {/* The first key replaces a marked number, like selected text. */}
        <View style={[styles.typed, editing?.fresh && shown !== '' && styles.marked]}>
          <AppText
            variant="cardTitle"
            color={shown === '' ? 'textTertiary' : done ? 'progress' : 'text'}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {shown || placeholder}
          </AppText>
        </View>
        {editing && !editing.fresh ? <View style={styles.cursor} /> : null}
      </View>
    </Pressable>
  );
}

/** Names of the columns, above the first row */
export function LoggerColumns() {
  const units = useUnits();
  return (
    // Every field already says what it is.
    <View aria-hidden style={styles.columns}>
      <ColumnName style={styles.setColumn}>SET</ColumnName>
      <ColumnName style={styles.lastColumn}>LAST TIME</ColumnName>
      <ColumnName style={styles.weightColumn}>{units.toUpperCase()}</ColumnName>
      <ColumnName style={styles.repsColumn}>REPS</ColumnName>
      <ColumnName style={styles.checkName}>OK</ColumnName>
    </View>
  );
}

function ColumnName({ children, style }: { children: string; style: object }) {
  return (
    <AppText variant="tag" color="textSecondary" numberOfLines={1} style={[style, styles.name]}>
      {children}
    </AppText>
  );
}

const CHECK_SIZE = 32;
const NUMBER_SIZE = 28;

const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  name: {
    textAlign: 'center',
  },
  row: {
    minHeight: size.loggerRowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.option,
  },
  current: {
    backgroundColor: colors.surface2,
  },
  setColumn: {
    width: NUMBER_SIZE,
  },
  /** On the row to do now, which has the same colour, only the number is left. */
  number: {
    height: NUMBER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  lastColumn: {
    flex: 80,
    textAlign: 'center',
  },
  weightColumn: {
    flex: 84,
  },
  repsColumn: {
    flex: 66,
  },
  checkColumn: {
    width: size.tapTarget,
    height: size.loggerRowHeight,
    alignItems: 'center',
    justifyContent: 'center',
    // The invisible frame around the check may reach the edge of the row.
    marginRight: -spacing.sm,
  },
  checkName: {
    width: size.tapTarget - spacing.sm,
  },
  field: {
    minHeight: size.loggerFieldHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    // Together with the space above and below, this is 48 to tap.
    marginVertical: (size.loggerRowHeight - size.loggerFieldHeight) / 2,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.tile,
    borderWidth: size.outline,
    borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  fieldDone: {
    borderColor: colors.progressFaint,
  },
  fieldEditing: {
    borderColor: colors.text,
    backgroundColor: colors.surface,
  },
  typed: {
    paddingHorizontal: 3,
    borderRadius: 4,
  },
  marked: {
    backgroundColor: colors.progressFill,
  },
  cursor: {
    width: 2,
    height: 18,
    borderRadius: 1,
    backgroundColor: colors.text,
  },
  check: {
    width: CHECK_SIZE,
    height: CHECK_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: size.outline,
    borderColor: colors.surface2,
    backgroundColor: colors.surface2,
  },
  checkCurrent: {
    borderColor: colors.primary,
  },
  checkDone: {
    borderColor: colors.progress,
    backgroundColor: colors.progress,
  },
  pressed: {
    opacity: 0.6,
  },
});
