import X from 'lucide-react-native/icons/x';
import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { StyleSheet, TextInput, type TextInputInstance, type TextInputProps } from 'react-native';

import { Pressable } from '@/components/Pressable';
import type { IconType } from '@/components/SolidIcons';
import { colors, radius, size, spacing, typography } from '@/theme';

type TextFieldProps = Omit<TextInputProps, 'style' | 'value' | 'ref'> & {
  /** Screen readers say this. The placeholder disappears once you type. */
  label: string;
  value: string;
  icon?: IconType;
  /** A little lower and fully round, for a search field above a list */
  compact?: boolean;
  /** Shows a small cross that empties the field */
  onClear?: () => void;
  /** Lets a page start typing for the user: ref.current?.focus() */
  ref?: RefObject<TextInputInstance | null>;
  /** A button at the end of the field, 48 wide */
  trailing?: ReactNode;
};

export function TextField({
  label,
  value,
  icon: Icon,
  compact = false,
  onClear,
  ref,
  trailing,
  ...rest
}: TextFieldProps) {
  const ownRef = useRef<TextInputInstance>(null);
  const inputRef = ref ?? ownRef;
  const [focused, setFocused] = useState(false);

  return (
    // Tapping the icon or the edge also starts typing. The field itself is only as big as its text.
    <Pressable
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      style={[styles.field, compact && styles.compact, focused && styles.focused]}
    >
      {Icon ? <Icon size={size.iconSmall} color={colors.textTertiary} /> : null}
      <TextInput
        {...rest}
        ref={inputRef}
        value={value}
        aria-label={label}
        placeholderTextColor={colors.textTertiary}
        selectionColor={colors.text}
        cursorColor={colors.text}
        keyboardAppearance="dark"
        onFocus={(event) => {
          setFocused(true);
          rest.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          rest.onBlur?.(event);
        }}
        style={styles.input}
      />
      {onClear && value !== '' ? (
        <Pressable role="button" aria-label="Clear" onPress={onClear} style={styles.clear}>
          <X size={size.iconSmall} color={colors.textSecondary} />
        </Pressable>
      ) : null}
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: size.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingLeft: spacing.md,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  compact: {
    minHeight: size.searchHeight,
    borderRadius: radius.full,
  },
  focused: {
    borderColor: colors.text,
  },
  input: {
    ...typography.input,
    // A fixed line height can push typed text off-centre on Android.
    lineHeight: undefined,
    flex: 1,
    minHeight: size.tapTarget,
    padding: 0,
    paddingRight: spacing.md,
    color: colors.text,
  },
  clear: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
