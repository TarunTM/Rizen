import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import type { WeekVolume } from '@/db/history';
import { formatDate, type Day } from '@/lib/date';
import { toProgress } from '@/lib/progress';
import { formatVolume } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

/** More would make the columns too narrow for a thumb. */
export const WEEKS_IN_CHART = 6;

/** Weight lifted per week, this week last. Tap a bar to see its number at the top. */
export function VolumeChart({ weeks }: { weeks: WeekVolume[] }) {
  const units = useUnits();
  const thisWeek = weeks.length - 1;
  const [selected, setSelected] = useState(thisWeek);
  const most = Math.max(...weeks.map(({ volume }) => volume));

  const nameOf = (index: number) =>
    index === thisWeek ? 'This week' : `Week of ${formatDate(weeks[index]!.monday)}`;

  return (
    <View style={styles.card}>
      <View style={styles.heading}>
        <AppText variant="stat">{formatVolume(weeks[selected]!.volume, units)}</AppText>
        <AppText variant="caption" color="textSecondary">
          {nameOf(selected)}
        </AppText>
      </View>

      <View style={styles.columns}>
        {weeks.map(({ monday, volume }, index) => (
          <Pressable
            key={monday}
            role="button"
            aria-label={`${nameOf(index)}: ${formatVolume(volume, units)}`}
            aria-selected={index === selected}
            onPress={() => setSelected(index)}
            style={styles.column}
          >
            <View style={styles.area}>
              <View
                style={[
                  styles.bar,
                  { height: `${toProgress(volume, most) * 100}%` },
                  index === selected && styles.selected,
                ]}
              />
            </View>
            <AppText
              variant="tag"
              color={index === selected ? 'text' : 'textSecondary'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={styles.date}
            >
              {labelOf(monday, weeks[index - 1]?.monday)}
            </AppText>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** "14", with the month if it is another one than in the label before: "7 Dec" */
function labelOf(monday: Day, before: Day | undefined): string {
  const label = formatDate(monday);
  return before?.slice(0, 7) === monday.slice(0, 7) ? label.split(' ')[0]! : label;
}

const CHART_HEIGHT = 96;
const BAR_WIDTH = 24;

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.cardLarge,
    backgroundColor: colors.surface,
  },
  heading: {
    gap: 2,
  },
  columns: {
    flexDirection: 'row',
  },
  column: {
    flex: 1,
    minWidth: size.tapTarget,
  },
  area: {
    height: CHART_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  bar: {
    width: BAR_WIDTH,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: colors.chartMuted,
  },
  selected: {
    backgroundColor: colors.progress,
  },
  date: {
    paddingTop: spacing.sm,
    textAlign: 'center',
  },
});
