import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, radius, size, spacing } from '@/theme';

type ChoiceTileProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Shown while the tile is selected */
  icon?: LucideIcon;
  /** Square tiles are for numbers and weekdays. */
  square?: boolean;
  'aria-label'?: string;
  style?: StyleProp<ViewStyle>;
};

/** Big choice in a form, such as a goal. The selected one is outlined in white, so it doesn't compete with the main button. */
export function ChoiceTile({
  label,
  selected,
  onPress,
  icon: Icon,
  square = false,
  'aria-label': ariaLabel,
  style,
}: ChoiceTileProps) {
  return (
    <Pressable
      role="button"
      aria-label={ariaLabel}
      aria-selected={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        square && styles.square,
        selected && styles.selected,
        pressed && styles.pressed,
        style,
      ]}
    >
      {selected && Icon ? <Icon size={size.iconSmall} color={colors.text} /> : null}
      <AppText
        variant={square ? 'cardTitle' : 'rowTitle'}
        color={selected ? 'text' : 'textSecondary'}
        numberOfLines={1}
        maxFontSizeMultiplier={1.4}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  square: {
    borderRadius: radius.option,
  },
  selected: {
    borderColor: colors.text,
    backgroundColor: colors.surface2,
  },
  pressed: {
    opacity: 0.8,
  },
});
