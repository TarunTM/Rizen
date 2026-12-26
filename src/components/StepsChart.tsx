import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { formatLongDay, weekdayOf, type Day } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { WEEKDAYS } from '@/lib/week';
import { colors, size, spacing } from '@/theme';

type StepsChartProps = {
  /** Seven days, the last one on the right. Null: nothing logged. */
  days: { day: Day; steps: number | null }[];
  goal: number;
  selected: Day;
  onSelect: (day: Day) => void;
};

/** A bar for each day, with a line at your goal. Tap a day to see or change it. */
export function StepsChart({ days, goal, selected, onSelect }: StepsChartProps) {
  const most = Math.max(goal, ...days.map(({ steps }) => steps ?? 0));

  return (
    <View>
      <View style={[styles.goal, { bottom: LABEL_HEIGHT + (goal / most) * CHART_HEIGHT }]} />
      <View style={styles.columns}>
        {days.map(({ day, steps }) => (
          <Pressable
            key={day}
            role="button"
            aria-label={`${formatLongDay(day)}: ${steps === null ? 'nothing logged' : `${formatNumber(steps)} steps`}`}
            aria-selected={day === selected}
            onPress={() => onSelect(day)}
            style={styles.column}
          >
            <View style={styles.area}>
              <View
                style={[
                  styles.bar,
                  { height: `${toProgress(steps ?? 0, most) * 100}%` },
                  day === selected && styles.selected,
                ]}
              />
            </View>
            <View style={styles.label}>
              <AppText
                variant="tag"
                color={day === selected ? 'text' : 'textSecondary'}
                maxFontSizeMultiplier={1.2}
              >
                {WEEKDAYS[weekdayOf(day)]?.charAt(0)}
              </AppText>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const CHART_HEIGHT = 96;
const LABEL_HEIGHT = 24;
const BAR_WIDTH = 24;

const styles = StyleSheet.create({
  goal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.textTertiary,
  },
  columns: {
    flexDirection: 'row',
  },
  column: {
    flex: 1,
    minHeight: size.tapTarget,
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
    borderTopLeftRadius: spacing.xs,
    borderTopRightRadius: spacing.xs,
    backgroundColor: colors.chartMuted,
  },
  selected: {
    backgroundColor: colors.progress,
  },
  label: {
    height: LABEL_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
});
