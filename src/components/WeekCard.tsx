import type { LucideIcon } from 'lucide-react-native';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Check from 'lucide-react-native/icons/check';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Moon from 'lucide-react-native/icons/moon';
import Snowflake from 'lucide-react-native/icons/snowflake';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { ProgressRing } from '@/components/ProgressRing';
import type { WeekGoal } from '@/db/schedule';
import { weekdayOf } from '@/lib/date';
import { plural } from '@/lib/format';
import type { WeekDay } from '@/lib/streak';
import { WEEKDAYS } from '@/lib/week';
import { colors, radius, size, spacing, type ColorToken } from '@/theme';

type WeekCardProps = {
  week: WeekGoal & { days: WeekDay[] };
  /** Something to know about this week, below the days */
  note?: string;
  onPress: () => void;
};

/** How your week is going: the goal as a ring, and what each day was or will be. */
export function WeekCard({ week: { done, goal, days }, note, onPress }: WeekCardProps) {
  const left = goal - done;
  const fromToday = days.slice(days.findIndex((day) => day.isToday));
  const daysLeft = fromToday.filter(({ state }) => state !== 'trained').length;
  const status =
    left <= 0
      ? 'Goal reached!'
      : // Never ask for more than the week has room for.
        left <= daysLeft
        ? `${plural(left, 'workout')} to go`
        : 'Every workout counts';

  return (
    <Pressable
      role="button"
      aria-label={`Weekly goal: ${done} of ${plural(goal, 'workout')}. Open history.`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.row}>
        <ProgressRing value={done} max={goal} label="Weekly goal" color="neutral">
          <AppText variant="stat" maxFontSizeMultiplier={1.2}>
            {done}
            <AppText variant="captionStrong" color="textSecondary" maxFontSizeMultiplier={1.2}>
              /{goal}
            </AppText>
          </AppText>
        </ProgressRing>

        <View style={styles.main}>
          <View style={styles.heading}>
            <View style={styles.title}>
              <AppText variant="cardTitle">Weekly goal</AppText>
              <AppText variant="caption" color={left > 0 ? 'textSecondary' : 'text'}>
                {status}
              </AppText>
            </View>
            <ChevronRight size={size.iconMedium} color={colors.textTertiary} />
          </View>
          <View style={styles.days}>
            {days.map((day) => (
              <DayMark key={day.day} {...day} />
            ))}
          </View>
        </View>
      </View>

      {note ? (
        <AppText variant="caption" color="textSecondary">
          {note}
        </AppText>
      ) : null}
    </Pressable>
  );
}

type Look = { icon?: LucideIcon; iconColor?: ColorToken; fill?: ColorToken; line?: ColorToken };

const LOOKS: Record<WeekDay['state'], Look> = {
  trained: { icon: Check, iconColor: 'onPrimary', fill: 'neutral' },
  // Done, but on another day
  'made up': { icon: Check, iconColor: 'neutral', line: 'neutral' },
  rest: { icon: Moon, iconColor: 'textSecondary', fill: 'surface2' },
  frozen: { icon: Snowflake, iconColor: 'info', fill: 'infoFaint' },
  // Moved: you can still do it on your next rest day.
  open: { icon: ArrowRight, iconColor: 'textSecondary', line: 'border' },
  planned: { line: 'border' },
  // Only a small dot. Nothing here blames you for a day.
  missed: {},
  free: {},
};

function DayMark({ day, state, isToday }: WeekDay) {
  const { icon: Icon, iconColor = 'text', fill, line } = LOOKS[state];
  const outline = isToday && state !== 'trained' ? 'text' : line;

  return (
    <View style={styles.day}>
      <View
        style={[
          styles.circle,
          outline && { borderColor: colors[outline] },
          fill && { backgroundColor: colors[fill] },
        ]}
      >
        {Icon ? <Icon size={ICON_SIZE} color={colors[iconColor]} strokeWidth={3} /> : null}
        {!Icon && !line ? <View style={styles.dot} /> : null}
      </View>
      <AppText
        variant="tag"
        color={isToday ? 'text' : 'textSecondary'}
        maxFontSizeMultiplier={1.4}
      >
        {WEEKDAYS[weekdayOf(day)]?.charAt(0)}
      </AppText>
    </View>
  );
}

const CIRCLE_SIZE = 26;
const ICON_SIZE = 14;
const DOT_SIZE = 6;

const styles = StyleSheet.create({
  card: {
    gap: spacing.ms,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  main: {
    flex: 1,
    gap: spacing.ms,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    gap: 2,
  },
  days: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: size.outline,
    borderColor: 'transparent',
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.textTertiary,
  },
  pressed: {
    opacity: 0.7,
  },
});
