import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, glow, radius, size, spacing } from '@/theme';

type PillButtonProps = {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  /** Small: inside a list row. Large: floats above the page. */
  size?: 'small' | 'medium' | 'large';
  variant?: 'filled' | 'outline';
  /** Draws the icon as a solid shape, for example the play icon */
  solidIcon?: boolean;
  /** For buttons that switch something on and off */
  selected?: boolean;
  /** What screen readers say, if the label alone isn't clear */
  'aria-label'?: string;
};

const ICON_SIZES = { small: 12, medium: size.iconTiny, large: size.iconSmall } as const;

/** Small round-ended button: "Start", "Add", "Create plan". */
export function PillButton({
  label,
  onPress,
  icon: Icon,
  size: pillSize = 'medium',
  variant = 'filled',
  solidIcon = false,
  selected,
  'aria-label': ariaLabel,
}: PillButtonProps) {
  const color = variant === 'filled' ? 'onPrimary' : 'primary';

  return (
    // The pill is drawn smaller than a thumb needs, so an invisible frame makes it 48 to tap.
    <Pressable
      role="button"
      aria-label={ariaLabel}
      aria-selected={selected}
      onPress={onPress}
      style={styles.touchArea}
    >
      {({ pressed }) => (
        <View style={[styles.pill, styles[pillSize], styles[variant], pressed && styles.pressed]}>
          {Icon ? (
            <Icon
              size={ICON_SIZES[pillSize]}
              color={colors[color]}
              fill={solidIcon ? colors[color] : 'none'}
              strokeWidth={2.5}
            />
          ) : null}
          <AppText
            variant={pillSize === 'small' ? 'captionStrong' : 'bodyStrong'}
            color={color}
            numberOfLines={1}
            maxFontSizeMultiplier={1.4}
          >
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    minWidth: size.tapTarget,
    minHeight: size.tapTarget,
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: size.outline,
    borderColor: colors.primary,
  },
  small: {
    minHeight: size.pillSmallHeight,
    gap: 5,
    paddingHorizontal: 10,
  },
  medium: {
    minHeight: size.pillHeight,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  large: {
    minHeight: size.tapTarget,
    gap: spacing.sm,
    paddingHorizontal: spacing.ml,
    boxShadow: glow.floating,
  },
  filled: {
    backgroundColor: colors.primary,
  },
  outline: {
    backgroundColor: 'transparent',
  },
  pressed: {
    opacity: 0.8,
  },
});
