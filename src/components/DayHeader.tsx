import PenLine from 'lucide-react-native/icons/pen-line';
import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { Sheet, SheetRow } from '@/components/Sheet';
import { plural } from '@/lib/format';
import { copyDay, dayName, usedDays } from '@/lib/planDraft';
import { usePlanBuilder } from '@/stores/planBuilder';
import { colors, size, spacing, typography } from '@/theme';

/** Name of the open day, and a way to use the same exercises on another day. */
export function DayHeader() {
  const { draft, setDraft, day, dayIndex, setDayIndex, setDay } = usePlanBuilder();
  const input = useRef<TextInputInstance>(null);
  const [copying, setCopying] = useState(false);

  const copyTo = (target: number) => {
    setDraft((current) => copyDay(current, dayIndex, target));
    // Opens the other day, so you see that it worked.
    setDayIndex(target);
    setCopying(false);
  };

  return (
    <View style={styles.row}>
      <Pressable accessible={false} onPress={() => input.current?.focus()} style={styles.name}>
        <PenLine size={size.iconSmall} color={colors.textTertiary} />
        <TextInput
          ref={input}
          value={day.name}
          onChangeText={(name) => setDay((current) => ({ ...current, name }))}
          aria-label={`Name of day ${dayIndex + 1}`}
          placeholder="e.g. Push Day"
          placeholderTextColor={colors.textTertiary}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          keyboardAppearance="dark"
          autoCapitalize="words"
          maxLength={30}
          returnKeyType="done"
          style={styles.input}
        />
      </Pressable>

      {day.exercises.length > 0 ? (
        <Pressable
          role="button"
          onPress={() => setCopying(true)}
          style={({ pressed }) => [styles.copy, pressed && styles.pressed]}
        >
          <AppText variant="chip" color="primary">
            Copy to day…
          </AppText>
        </Pressable>
      ) : null}

      <Sheet
        open={copying}
        onClose={() => setCopying(false)}
        title={`Copy ${dayName(day, dayIndex)} to`}
        text="The other day gets the same name, exercises and sets."
      >
        {usedDays(draft).map((other, index) =>
          index === dayIndex ? null : (
            <SheetRow
              key={index}
              label={other.name.trim() ? `Day ${index + 1} · ${other.name.trim()}` : `Day ${index + 1}`}
              hint={
                other.exercises.length > 0
                  ? `Replaces ${plural(other.exercises.length, 'exercise')}`
                  : 'Empty'
              }
              onPress={() => copyTo(index)}
            />
          ),
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    ...typography.cardTitle,
    // A fixed line height can push typed text off-centre on Android.
    lineHeight: undefined,
    flex: 1,
    minHeight: size.tapTarget,
    padding: 0,
    includeFontPadding: false,
    color: colors.text,
  },
  copy: {
    minHeight: size.tapTarget,
    justifyContent: 'center',
    paddingLeft: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
});
