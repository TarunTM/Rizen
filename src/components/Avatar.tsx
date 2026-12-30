import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PersonIcon } from '@/components/SolidIcons';
import { initialsOf } from '@/lib/format';
import { colors, gradients, radius } from '@/theme';

const SIZES = {
  /** In the navigation */
  tiny: { diameter: 28, text: 'tag', icon: 16 },
  small: { diameter: 36, text: 'chip', icon: 18 },
  medium: { diameter: 50, text: 'heading', icon: 26 },
  large: { diameter: 80, text: 'display', icon: 40 },
} as const;

type AvatarProps = {
  name: string | null;
  size?: keyof typeof SIZES;
  /** Grey instead of silver: no workout today yet */
  quiet?: boolean;
};

/** Your picture. For now: your initials on a silver circle, like the ring of our logo. */
export function Avatar({ name, size = 'medium', quiet = false }: AvatarProps) {
  const { diameter, text, icon } = SIZES[size];
  const initials = initialsOf(name ?? '');
  const color = quiet ? 'textSecondary' : 'onPrimary';

  return (
    // Hidden from screen readers: the name is always written next to it.
    <View
      aria-hidden
      style={[styles.circle, quiet && styles.quiet, { width: diameter, height: diameter }]}
    >
      {initials ? (
        <AppText variant={text} color={color} maxFontSizeMultiplier={1}>
          {initials}
        </AppText>
      ) : (
        <PersonIcon size={icon} color={colors[color]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundImage: gradients.avatar,
  },
  quiet: {
    backgroundImage: 'none',
    backgroundColor: colors.fill,
  },
});
