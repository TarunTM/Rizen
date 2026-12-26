import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Pressable } from '@/components/Pressable';
import { colors, size, spacing } from '@/theme';

type ProfileRowProps = { name: string | null; level: number; onPress: () => void };

/** You, at the top of Settings. Opens the page where you change your name. */
export function ProfileRow({ name, level, onPress }: ProfileRowProps) {
  return (
    <Pressable
      role="button"
      aria-label={name ? `${name}, level ${level}. Edit profile.` : 'Add your name'}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Avatar name={name} />
      <View style={styles.text}>
        <AppText variant="name" numberOfLines={1}>
          {name ?? 'Add your name'}
        </AppText>
        <AppText variant="bodyStrong" color="textSecondary">
          LVL {level}
        </AppText>
      </View>
      <ChevronRight size={size.icon} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
