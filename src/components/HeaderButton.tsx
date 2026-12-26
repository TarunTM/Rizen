import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { colors, size } from '@/theme';

type HeaderButtonProps = {
  icon: LucideIcon;
  /** Screen readers say this, because there is no text. */
  label: string;
  onPress: () => void;
};

/** An icon without a circle around it, at the top right of Home and Profile. */
export function HeaderButton({ icon: Icon, label, onPress }: HeaderButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon size={ICON_SIZE} color={colors.text} />
    </Pressable>
  );
}

const ICON_SIZE = 22;

/** From the edge of a button to its icon. Pull the button back by this much to align the icon. */
export const HEADER_BUTTON_PADDING = (size.tapTarget - ICON_SIZE) / 2;

const styles = StyleSheet.create({
  button: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
