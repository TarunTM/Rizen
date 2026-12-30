import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { FlameIcon } from '@/components/SolidIcons';
import { plural } from '@/lib/format';
import type { Streak } from '@/lib/streak';
import { colors, glass, size, spacing } from '@/theme';

type StreakBadgeProps = {
  streak: Pick<Streak, 'current' | 'best'>;
  /** Shows what the number means, and your freezes */
  onPress: () => void;
};

/** Days on plan in a row. Without a streak: your best one. */
export function StreakBadge({ streak: { current, best }, onPress }: StreakBadgeProps) {
  const active = current > 0;
  const flame = active ? colors.flame : colors.textTertiary;

  return (
    <Pressable
      role="button"
      aria-label={`Streak: ${plural(current, 'day')}. Best: ${best}. How it works.`}
      onPress={onPress}
      style={({ pressed }) => [styles.badge, pressed && styles.pressed]}
    >
      <FlameIcon size={size.iconSmall} color={flame} />
      {active || best === 0 ? (
        <AppText variant="stat">{current}</AppText>
      ) : (
        <AppText variant="bodyStrong" color="textSecondary">
          Best {best}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    ...glass.round,
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: spacing.ms,
    paddingRight: spacing.md,
  },
  pressed: {
    opacity: 0.7,
  },
});
