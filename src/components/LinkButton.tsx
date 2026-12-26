import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import type { IconType } from '@/components/SolidIcons';
import { colors, size, spacing, type ColorToken } from '@/theme';

type LinkButtonProps = {
  label: string;
  /** Before the label */
  icon?: IconType;
  color?: ColorToken;
  onPress: () => void;
};

/** Text you can tap, for the choice that isn't the main one. */
export function LinkButton({ label, icon: Icon, color = 'primary', onPress }: LinkButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      {Icon ? <Icon size={ICON_SIZE} color={colors[color]} /> : null}
      <AppText variant="bodyStrong" color={color}>
        {label}
      </AppText>
    </Pressable>
  );
}

const ICON_SIZE = 16;

const styles = StyleSheet.create({
  link: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
});
