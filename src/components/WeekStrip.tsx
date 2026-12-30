import type { LucideIcon } from 'lucide-react-native';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Check from 'lucide-react-native/icons/check';
import Moon from 'lucide-react-native/icons/moon';
import Snowflake from 'lucide-react-native/icons/snowflake';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import type { WeekGoal } from '@/db/schedule';
import { weekdayOf } from '@/lib/date';
import { plural } from '@/lib/format';
import type { WeekDay } from '@/lib/streak';
import { WEEKDAYS } from '@/lib/week';
import { colors, radius, size, type ColorToken } from '@/theme';

type WeekStripProps = {
  week: WeekGoal & { days: WeekDay[] };
  onPress: () => void;
};

/** Monday to Sunday on one line, white as far as the week is: what each day was or will be. */
export function WeekStrip({ week: { done, goal, days }, onPress }: WeekStripProps) {
  const today = days.findIndex(({ isToday }) => isToday);

  return (
    <Pressable
      role="button"
      aria-label={`This week: ${done} of ${plural(goal, 'workout')}. Open history.`}
      onPress={onPress}
      style={({ pressed }) => [styles.strip, pressed && styles.pressed]}
    >
      <View style={styles.row}>
        {days.map(({ day, isToday }) => (
          <AppText
            key={day}
            variant="bodyStrong"
            color={isToday ? 'text' : 'textTertiary'}
            maxFontSizeMultiplier={1.4}
            style={styles.letter}
          >
            {WEEKDAYS[weekdayOf(day)]?.charAt(0)}
          </AppText>
        ))}
      </View>
      <View style={styles.row}>
        <View style={styles.line}>
          <View style={[styles.soFar, { width: `${(today / (days.length - 1)) * 100}%` }]} />
        </View>
        {days.map((day) => (
          <DayMark key={day.day} {...day} />
        ))}
      </View>
    </Pressable>
  );
}

type Look = { icon?: LucideIcon; iconColor?: ColorToken; fill?: ColorToken; line?: ColorToken };

const LOOKS: Record<WeekDay['state'], Look> = {
  trained: { icon: Check, iconColor: 'onPrimary', fill: 'progress', line: 'progress' },
  // Done, but on another day
  'made up': { icon: Check, iconColor: 'progress', line: 'progress' },
  rest: { icon: Moon, iconColor: 'textSecondary' },
  frozen: { icon: Snowflake, iconColor: 'info', line: 'info' },
  // Moved: you can still do it on your next rest day.
  open: { icon: ArrowRight, iconColor: 'textSecondary' },
  planned: {},
  // The same empty circle as a day to come. Nothing here blames you for a day.
  missed: {},
  free: {},
};

function DayMark({ state, isToday }: WeekDay) {
  const { icon: Icon, iconColor = 'text', fill, line } = LOOKS[state];

  return (
    <View
      style={[
        styles.circle,
        line && { borderColor: colors[line] },
        fill && { backgroundColor: colors[fill] },
        isToday && styles.today,
      ]}
    >
      {Icon ? (
        <Icon
          // A check fills less of its frame than the other icons do.
          size={Icon === Check ? size.iconSmall : size.iconTiny}
          color={colors[iconColor]}
          strokeWidth={2.5}
        />
      ) : isToday ? (
        <View style={styles.dot} />
      ) : null}
    </View>
  );
}

const CIRCLE_SIZE = 32;
const LINE_HEIGHT = 2;
const DOT_SIZE = 8;

const styles = StyleSheet.create({
  strip: {
    gap: 9,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  letter: {
    width: CIRCLE_SIZE,
    textAlign: 'center',
  },
  /** From the middle of Monday to the middle of Sunday, behind the circles */
  line: {
    position: 'absolute',
    top: (CIRCLE_SIZE - LINE_HEIGHT) / 2,
    left: CIRCLE_SIZE / 2,
    right: CIRCLE_SIZE / 2,
    height: LINE_HEIGHT,
    backgroundColor: colors.surface2,
  },
  soFar: {
    height: LINE_HEIGHT,
    backgroundColor: colors.progress,
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: size.outline,
    borderColor: colors.outline,
    // Solid, so the line behind it doesn't shine through
    backgroundColor: colors.surface,
  },
  today: {
    borderWidth: 2,
    borderColor: colors.progress,
  },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.progress,
  },
  pressed: {
    opacity: 0.7,
  },
});
