import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, fonts, glow, radius, size, spacing, type ColorToken } from '@/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  /** Use one primary button per screen, for its main action. */
  variant?: 'primary' | 'secondary' | 'danger';
  /** Before the label, for example a play icon */
  icon?: LucideIcon;
  /** Draws the icon as a solid shape, as on the small Start button */
  solidIcon?: boolean;
  /** After the label: an arrow to the next step */
  iconAfter?: LucideIcon;
  /** Number in a dark circle at the start, for example how many exercises were added */
  count?: number;
  disabled?: boolean;
  /** A bit lower with sharper corners: inside a card or the Record sheet */
  compact?: boolean;
  /** Without the lime light around it, on a card that already stands out */
  flat?: boolean;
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
  solidIcon = false,
  iconAfter: IconAfter,
  count,
  disabled = false,
  compact = false,
  flat = false,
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
        styles[variant],
        variant === 'primary' && !disabled && !flat && styles.glow,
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
      {Icon ? (
        <Icon
          size={size.iconSmall}
          color={colors[textColor]}
          fill={solidIcon ? colors[textColor] : 'none'}
        />
      ) : null}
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
    borderRadius: radius.card,
    borderWidth: 1,
  },
  compact: {
    minHeight: size.buttonCompactHeight,
    borderRadius: radius.option,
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
  glow: {
    boxShadow: glow.button,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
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
