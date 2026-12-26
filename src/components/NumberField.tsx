import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { StyleSheet, TextInput, type TextInputInstance } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { parseReps } from '@/lib/sets';
import { formatWeight, parseWeight, type Units } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { colors, radius, size, typography, type ColorToken } from '@/theme';

type NumberFieldProps = {
  /** Screen readers say this. */
  label: string;
  placeholder?: string;
  placeholderColor?: ColorToken;
  ref?: Ref<TextInputInstance>;
  /** The "next" key on the keyboard. Without it, the key closes the keyboard. */
  onNext?: () => void;
} & (
  | { kind: 'reps'; value: number; onChange: (value: number) => void }
  /** The value is in kg. The field shows it in your units. */
  | { kind: 'weight'; value: number | null; onChange: (value: number | null) => void }
);

/**
 * Small field for reps or weight. Passes on every number that makes sense while you type. If you
 * leave it with something else in it, the last good number comes back.
 */
export function NumberField(props: NumberFieldProps) {
  const { label, placeholder, placeholderColor = 'textTertiary', ref, onNext } = props;
  const input = useRef<TextInputInstance>(null);
  useImperativeHandle(ref, () => input.current!, []);
  const units = useUnits();

  // What you are typing right now, such as "62." on the way to 62.5, and the number it stands for.
  const [typed, setTyped] = useState<{ text: string; value: number | null } | null>(null);
  // The number can also change in another way: remove a set, and the next one moves up into this
  // row. Then what you typed no longer counts.
  const stillTyping = typed !== null && typed.value === props.value;
  const saved = textOf(props, units);

  const change = (text: string) => {
    if (props.kind === 'reps') {
      const reps = parseReps(text);
      setTyped({ text, value: reps ?? props.value });
      if (reps !== undefined) props.onChange(reps);
    } else {
      const weight = parseWeight(text, units);
      setTyped({ text, value: weight === undefined ? props.value : weight });
      if (weight !== undefined) props.onChange(weight);
    }
  };

  return (
    // Drawn 36 high as in Figma, inside an invisible frame that makes it 48 to tap.
    <Pressable
      accessible={false}
      onPress={() => input.current?.focus()}
      style={styles.touchArea}
    >
      <TextInput
        ref={input}
        value={stillTyping ? typed.text : saved}
        onChangeText={change}
        onBlur={() => setTyped(null)}
        aria-label={label}
        placeholder={placeholder}
        placeholderTextColor={colors[placeholderColor]}
        inputMode={props.kind === 'reps' ? 'numeric' : 'decimal'}
        maxLength={props.kind === 'reps' ? 3 : 7}
        // Tap and type: no need to delete the old number first.
        selectTextOnFocus
        returnKeyType={onNext ? 'next' : 'done'}
        // Keeps the keyboard open on the way to the next field.
        submitBehavior={onNext ? 'submit' : 'blurAndSubmit'}
        onSubmitEditing={onNext}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        keyboardAppearance="dark"
        maxFontSizeMultiplier={1.4}
        style={styles.field}
      />
    </Pressable>
  );
}

function textOf({ kind, value }: Pick<NumberFieldProps, 'kind' | 'value'>, units: Units): string {
  if (value === null) return '';
  return kind === 'reps' ? String(value) : formatWeight(value, units);
}

const styles = StyleSheet.create({
  touchArea: {
    minHeight: size.tapTarget,
    justifyContent: 'center',
  },
  field: {
    ...typography.bodyStrong,
    // A fixed line height can push typed text off-centre on Android.
    lineHeight: undefined,
    minHeight: size.fieldHeight,
    padding: 0,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    color: colors.text,
  },
});
