import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import type { IconType } from '@/components/SolidIcons';
import { colors, fonts, glass, radius, size, spacing, type ColorToken } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** Use one primary button per screen, for its main action. */
  variant?: 'primary' | 'secondary' | 'danger';
  /** Before the label, for example a play icon */
  icon?: IconType;
  /** After the label: an arrow to the next step */
  iconAfter?: IconType;
  /** Number in a dark circle at the start, for example how many exercises were added */
  count?: number;
  disabled?: boolean;
  /** A bit lower: inside a card or the Record sheet */
  compact?: boolean;
  /** What screen readers say, if the label alone isn't clear */
  'aria-label'?: string;
};

const TEXT_COLORS = {
  primary: 'onPrimary',
  secondary: 'text',
  danger: 'danger',
} as const satisfies Record<string, ColorToken>;

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  iconAfter: IconAfter,
  count,
  disabled = false,
  compact = false,
  'aria-label': ariaLabel,
}: ButtonProps) {
  const textColor = disabled ? 'textTertiary' : TEXT_COLORS[variant];

  return (
    <Pressable
      role="button"
      aria-label={ariaLabel}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        compact && styles.compact,
        !disabled && styles[variant],
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      {count !== undefined ? (
        <View style={styles.count}>
          <AppText variant="bodyStrong" color="primary" style={styles.countText}>
            {count}
          </AppText>
        </View>
      ) : null}
      {Icon ? <Icon size={size.iconSmall} color={colors[textColor]} /> : null}
      <AppText variant="cardTitle" color={textColor} style={styles.label}>
        {label}
      </AppText>
      {IconAfter ? <IconAfter size={size.iconSmall} color={colors[textColor]} /> : null}
    </Pressable>
  );
}

const COUNT_SIZE = 28;

const styles = StyleSheet.create({
  base: {
    minHeight: size.buttonHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  compact: {
    minHeight: size.buttonCompactHeight,
  },
  label: {
    // Lets a long label wrap (large phone text size) instead of pushing the icon out.
    flexShrink: 1,
    textAlign: 'center',
  },
  count: {
    position: 'absolute',
    left: 14,
    minWidth: COUNT_SIZE,
    height: COUNT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.onPrimary,
  },
  countText: {
    fontFamily: fonts.black,
  },
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: glass.round,
  danger: {
    backgroundColor: colors.dangerFaint,
    borderColor: colors.dangerFaint,
  },
  disabled: {
    backgroundColor: colors.surface2,
    borderColor: colors.surface2,
  },
  pressed: {
    opacity: 0.8,
  },
});
