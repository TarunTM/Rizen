import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { addMonths, monthOf, weeksOf, type Month } from '@/lib/calendar';
import { formatLongDay, formatMonth, type Day } from '@/lib/date';
import { WEEKDAYS } from '@/lib/week';
import { colors, radius, size, spacing } from '@/theme';

type MonthCalendarProps = {
  month: Month;
  today: Day;
  /** The month of your first workout. There is nothing to see before it. */
  firstMonth: Month;
  /** Days with a workout */
  trained: ReadonlySet<Day>;
  onChangeMonth: (month: Month) => void;
  onOpenDay: (day: Day) => void;
};

/** One month, with a lime circle on every day you trained. */
export function MonthCalendar({
  month,
  today,
  firstMonth,
  trained,
  onChangeMonth,
  onOpenDay,
}: MonthCalendarProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Arrow
          label="Month before"
          back
          disabled={month <= firstMonth}
          onPress={() => onChangeMonth(addMonths(month, -1))}
        />
        <AppText variant="cardTitle" role="heading">
          {formatMonth(month)}
        </AppText>
        <Arrow
          label="Next month"
          disabled={month >= monthOf(today)}
          onPress={() => onChangeMonth(addMonths(month, 1))}
        />
      </View>

      <View aria-hidden style={styles.week}>
        {WEEKDAYS.map((name) => (
          <AppText key={name} variant="tag" color="textSecondary" style={styles.letter}>
            {name.charAt(0)}
          </AppText>
        ))}
      </View>

      {weeksOf(month).map((week, index) => (
        <View key={index} style={styles.week}>
          {week.map((day, weekday) =>
            day === null ? (
              <View key={weekday} style={styles.day} />
            ) : trained.has(day) ? (
              <Pressable
                key={weekday}
                role="button"
                aria-label={`Workout on ${formatLongDay(day)}`}
                onPress={() => onOpenDay(day)}
                style={({ pressed }) => [styles.day, pressed && styles.pressed]}
              >
                <View style={[styles.circle, styles.trained]}>
                  <DayNumber day={day} color="onPrimary" />
                </View>
              </Pressable>
            ) : (
              <View key={weekday} style={styles.day}>
                <View style={[styles.circle, day === today && styles.today]}>
                  <DayNumber day={day} color={day === today ? 'text' : 'textSecondary'} />
                </View>
              </View>
            ),
          )}
        </View>
      ))}
    </View>
  );
}

function DayNumber({ day, color }: { day: Day; color: 'text' | 'textSecondary' | 'onPrimary' }) {
  return (
    <AppText variant="chip" color={color} maxFontSizeMultiplier={1.3}>
      {Number(day.slice(8))}
    </AppText>
  );
}

type ArrowProps = { label: string; back?: boolean; disabled: boolean; onPress: () => void };

function Arrow({ label, back = false, disabled, onPress }: ArrowProps) {
  const Icon = back ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      repeat
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
    >
      <Icon size={size.icon} color={disabled ? colors.border : colors.text} />
    </Pressable>
  );
}

const CIRCLE_SIZE = 36;

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.sm,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrow: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  week: {
    flexDirection: 'row',
  },
  letter: {
    flex: 1,
    paddingVertical: spacing.xs,
    textAlign: 'center',
  },
  // The card has no space at its sides, so a day is 48 wide on every phone.
  day: {
    flex: 1,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  trained: {
    backgroundColor: colors.primary,
  },
  today: {
    borderWidth: size.outline,
    borderColor: colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
});
