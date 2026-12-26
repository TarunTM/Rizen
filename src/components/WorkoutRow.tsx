import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { Tag } from '@/components/Tag';
import type { WorkoutSummary } from '@/db/history';
import { formatDuration, weekdayOf } from '@/lib/date';
import { plural } from '@/lib/format';
import { formatVolume } from '@/lib/units';
import { WEEKDAYS } from '@/lib/week';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

type WorkoutRowProps = { workout: WorkoutSummary; onPress: () => void };

/** One workout in the history. */
export function WorkoutRow({ workout, onPress }: WorkoutRowProps) {
  const units = useUnits();
  const { name, date, startedAt, endedAt, volume, sets, records } = workout;
  const facts = [
    formatDuration((endedAt ?? startedAt).getTime() - startedAt.getTime()),
    volume > 0 ? formatVolume(volume, units) : plural(sets, 'set'),
  ];

  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.date}>
        <AppText variant="statSmall" maxFontSizeMultiplier={1.2}>
          {Number(date.slice(8))}
        </AppText>
        <AppText variant="tag" color="textSecondary" maxFontSizeMultiplier={1.2}>
          {WEEKDAYS[weekdayOf(date)]?.slice(0, 3)}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="rowTitle" numberOfLines={2}>
          {name}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {facts.join(' · ')}
        </AppText>
      </View>
      {records > 0 ? <Tag label={plural(records, 'PR')} variant="record" /> : null}
      <ChevronRight size={size.iconMedium} color={colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    padding: spacing.ms,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  date: {
    width: size.tile,
    height: size.tile,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tile,
    backgroundColor: colors.surface2,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
