import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { colors, radius, size } from '@/theme';

type IconButtonProps = {
  icon: LucideIcon;
  /** Screen readers say this, because there is no text. */
  label: string;
  /** Turns the button lime, for example while a filter is on */
  active?: boolean;
  /** You can press it several times in a row. */
  repeat?: boolean;
  onPress: () => void;
};

/** Round button with only an icon, used in page headers. */
export function IconButton({
  icon: Icon,
  label,
  active = false,
  repeat,
  onPress,
}: IconButtonProps) {
  return (
    // Drawn 40 round as in Figma, inside an invisible frame that makes it 48 to tap.
    <Pressable
      repeat={repeat}
      role="button"
      aria-label={label}
      onPress={onPress}
      style={styles.touchArea}
    >
      {({ pressed }) => (
        <View style={[styles.circle, active && styles.active, pressed && styles.pressed]}>
          <Icon size={size.iconMedium} color={active ? colors.primary : colors.text} />
        </View>
      )}
    </Pressable>
  );
}

/** How far the invisible frame sticks out. Pull the button back by this much to align the circle. */
const OVERHANG = (size.tapTarget - size.roundButton) / 2;

const styles = StyleSheet.create({
  touchArea: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    margin: -OVERHANG,
  },
  circle: {
    width: size.roundButton,
    height: size.roundButton,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  active: {
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
});
