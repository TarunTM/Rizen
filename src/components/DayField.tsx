import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Pressable } from '@/components/Pressable';
import type { IconType } from '@/components/SolidIcons';
import { TextField } from '@/components/TextField';
import { addDays, formatPastDay, type Day } from '@/lib/date';
import { colors, size, spacing } from '@/theme';

type DayFieldProps = {
  day: Day;
  today: Day;
  onDay: (day: Day) => void;
  /** "Weight in kg" */
  label: string;
  icon: IconType;
  /** Opens the keyboard right away for a day that has nothing yet. */
  autoFocus?: boolean;
  /** What this day has now, as text. Empty: nothing yet. */
  saved: string;
  placeholder: string;
  /** Null for an empty field, `undefined` for something that can't be right */
  parse: (text: string) => number | null | undefined;
  /** What to do about a number that can't be right */
  hint: string;
  onSave: (value: number | null) => void;
};

/**
 * One number for one day, with arrows to the days before. Give it the day as `key`, so it starts
 * again with the number of that day.
 */
export function DayField({
  day,
  today,
  onDay,
  label,
  icon,
  autoFocus = true,
  saved,
  placeholder,
  parse,
  hint,
  onSave,
}: DayFieldProps) {
  const [text, setText] = useState(saved);
  const value = parse(text);
  const changed = text.trim() !== saved;
  const removing = value === null && saved !== '';

  const save = () => {
    if (value === undefined || !changed) return;
    Keyboard.dismiss();
    onSave(value);
  };

  return (
    <View style={styles.box}>
      <DayPicker day={day} today={today} onDay={onDay} />

      <View style={styles.row}>
        <View style={styles.field}>
          <TextField
            label={label}
            icon={icon}
            value={text}
            placeholder={placeholder}
            onChangeText={setText}
            inputMode="decimal"
            maxLength={7}
            // Opens ready to type, unless this day is done already.
            autoFocus={autoFocus && day === today && saved === ''}
            selectTextOnFocus
            returnKeyType="done"
            onSubmitEditing={save}
          />
        </View>
        <Button
          label={removing ? 'Remove' : 'Save'}
          disabled={!changed || value === undefined}
          flat
          onPress={save}
        />
      </View>
      {value === undefined ? (
        <AppText variant="caption" color="textSecondary">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

type DayPickerProps = Pick<DayFieldProps, 'day' | 'today' | 'onDay'>;

/** The day, with arrows to the one before and after */
export function DayPicker({ day, today, onDay }: DayPickerProps) {
  return (
    <View style={styles.days}>
      <Arrow icon={ChevronLeft} label="Day before" onPress={() => onDay(addDays(day, -1))} />
      <AppText variant="cardTitle" role="heading">
        {formatPastDay(day, today)}
      </AppText>
      <Arrow
        icon={ChevronRight}
        label="Day after"
        disabled={day >= today}
        onPress={() => onDay(addDays(day, 1))}
      />
    </View>
  );
}

type ArrowProps = { icon: IconType; label: string; disabled?: boolean; onPress: () => void };

function Arrow({ icon: Icon, label, disabled = false, onPress }: ArrowProps) {
  return (
    <Pressable
      repeat
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Icon size={size.icon} color={disabled ? colors.border : colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: spacing.sm,
  },
  days: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrow: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  field: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
