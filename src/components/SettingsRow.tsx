import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import type { IconType } from '@/components/SolidIcons';
import { colors, size, spacing } from '@/theme';

type SettingsRowProps = {
  icon: IconType;
  label: string;
  /** What you chose */
  value?: string;
  onPress: () => void;
};

/** One line of the settings. Opens a sheet or another page. */
export function SettingsRow({ icon: Icon, label, value, onPress }: SettingsRowProps) {
  return (
    <Pressable
      role="button"
      aria-label={value ? `${label}: ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Icon size={size.icon} color={colors.text} />
      <AppText variant="cardTitle" numberOfLines={1} style={styles.label}>
        {label}
      </AppText>
      {value ? (
        <AppText color="textSecondary" numberOfLines={1} style={styles.value}>
          {value}
        </AppText>
      ) : null}
      <ChevronRight size={size.icon} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: size.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderFaint,
  },
  value: {
    // An email address can be long.
    maxWidth: '55%',
  },
  label: {
    flex: 1,
    paddingLeft: spacing.sm,
  },
  pressed: {
    opacity: 0.7,
  },
});
