import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, radius, size } from '@/theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  /** What screen readers say, if the label alone isn't clear */
  'aria-label'?: string;
};

/** Small choice, for example a muscle filter. The selected one is filled with lime. */
export function Chip({ label, selected = false, onPress, 'aria-label': ariaLabel }: ChipProps) {
  return (
    // The chip is drawn smaller than a thumb needs, so an invisible frame makes it 48 to tap.
    <Pressable
      role="button"
      aria-label={ariaLabel}
      aria-selected={selected}
      onPress={onPress}
      style={styles.touchArea}
    >
      {({ pressed }) => (
        <View style={[styles.chip, selected && styles.selected, pressed && styles.pressed]}>
          <AppText
            variant="chip"
            color={selected ? 'onPrimary' : 'textSecondary'}
            numberOfLines={1}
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
  chip: {
    minHeight: size.chipHeight,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 13,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },
});
