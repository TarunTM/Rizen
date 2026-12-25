import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

type NotesFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (text: string) => void;
};

/** Grows with what you write. */
export function NotesField({ label, placeholder, value, onChange }: NotesFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      aria-label={label}
      placeholder={placeholder}
      placeholderTextColor={colors.textTertiary}
      multiline
      maxLength={500}
      selectionColor={colors.primary}
      cursorColor={colors.primary}
      keyboardAppearance="dark"
      style={[styles.field, focused && styles.focused]}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    ...typography.body,
    minHeight: 80,
    padding: spacing.md,
    textAlignVertical: 'top',
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  focused: {
    borderColor: colors.primary,
  },
});
