import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, size, spacing } from '@/theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
};

/** Small choice, for example a muscle filter. Selected chips get a lime outline. */
export function Chip({ label, selected = false, onPress }: ChipProps) {
  return (
    // The chip is drawn smaller than a thumb needs, so an invisible frame makes it 48 to tap.
    <Pressable role="button" aria-selected={selected} onPress={onPress} style={styles.touchArea}>
      {({ pressed }) => (
        <View style={[styles.chip, selected && styles.selected, pressed && styles.pressed]}>
          <AppText variant="caption" color={selected ? 'text' : 'textSecondary'} numberOfLines={1}>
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
  chip: {
    minHeight: size.chipHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.chip,
    borderWidth: size.outline,
    borderColor: colors.surface2,
    backgroundColor: colors.surface2,
  },
  selected: {
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
