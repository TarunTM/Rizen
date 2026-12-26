import Flame from 'lucide-react-native/icons/flame';
import Snowflake from 'lucide-react-native/icons/snowflake';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { plural } from '@/lib/format';
import type { Streak } from '@/lib/streak';
import { colors, radius, size, spacing } from '@/theme';

type StreakBadgeProps = {
  streak: Pick<Streak, 'current' | 'best' | 'freezes'>;
  /** Shows what the numbers mean */
  onPress: () => void;
};

/** Days on plan in a row, and the freezes that protect them. Without a streak: your best one. */
export function StreakBadge({ streak: { current, best, freezes }, onPress }: StreakBadgeProps) {
  const active = current > 0;
  const flame = active ? colors.flame : colors.textTertiary;

  return (
    <Pressable
      role="button"
      aria-label={`Streak: ${plural(current, 'day')}. Best: ${best}. ${plural(freezes, 'freeze')}.`}
      onPress={onPress}
      style={({ pressed }) => [styles.badge, pressed && styles.pressed]}
    >
      <View style={[styles.circle, !active && styles.quiet]}>
        <Flame size={size.iconSmall} color={flame} fill={flame} />
      </View>
      {active || best === 0 ? (
        <AppText variant="stat">{current}</AppText>
      ) : (
        <AppText variant="bodyStrong" color="textSecondary">
          Best {best}
        </AppText>
      )}
      {freezes > 0 ? (
        <View style={styles.freezes}>
          <Snowflake size={size.iconTiny} color={colors.info} strokeWidth={2.5} />
          <AppText variant="bodyStrong" color="info">
            {freezes}
          </AppText>
        </View>
      ) : null}
    </Pressable>
  );
}

const CIRCLE_SIZE = 32;

const styles = StyleSheet.create({
  badge: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.flameFaint,
  },
  quiet: {
    backgroundColor: colors.surface,
  },
  freezes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
