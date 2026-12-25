import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, size, spacing, type ColorToken } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** Use one primary button per screen, for its main action. */
  variant?: 'primary' | 'secondary';
  icon?: LucideIcon;
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  disabled = false,
}: ButtonProps) {
  const textColor: ColorToken = disabled
    ? 'textTertiary'
    : variant === 'primary'
      ? 'onPrimary'
      : 'text';

  return (
    <Pressable
      role="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {Icon ? <Icon size={size.iconSmall} color={colors[textColor]} /> : null}
      <AppText variant="button" color={textColor} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: size.buttonHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    borderWidth: size.outline,
  },
  label: {
    // Lets a long label wrap (large phone text size) instead of pushing the icon out.
    flexShrink: 1,
    textAlign: 'center',
  },
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  disabled: {
    backgroundColor: colors.surface2,
    borderColor: colors.surface2,
  },
  pressed: {
    opacity: 0.8,
  },
});
