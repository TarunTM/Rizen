import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, radius, size, spacing } from '@/theme';

type BigChoiceProps = {
  label: string;
  /** What it means for you */
  text: string;
  selected: boolean;
  onPress: () => void;
};

/** One answer to a question that has the page for itself */
export function BigChoice({ label, text, selected, onPress }: BigChoiceProps) {
  return (
    <Pressable
      role="button"
      aria-selected={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.text}>
        <AppText variant="cardTitle">{label}</AppText>
        <AppText color="textSecondary">{text}</AppText>
      </View>
      {selected ? <Check size={size.iconMedium} color={colors.text} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingVertical: spacing.ms,
    paddingHorizontal: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.text,
    backgroundColor: colors.surface2,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
