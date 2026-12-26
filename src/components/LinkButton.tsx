import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, size, spacing } from '@/theme';

type LinkButtonProps = {
  label: string;
  /** Drawn as a solid shape before the label */
  icon?: LucideIcon;
  onPress: () => void;
};

/** Lime text you can tap, for the choice that isn't the main one. */
export function LinkButton({ label, icon: Icon, onPress }: LinkButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      {Icon ? <Icon size={ICON_SIZE} color={colors.primary} fill={colors.primary} /> : null}
      <AppText variant="bodyStrong" color="primary">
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
