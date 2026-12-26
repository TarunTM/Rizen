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

/** Monday to Sunday: what each day was or will be, with a dot above today. */
export function WeekStrip({ week: { done, goal, days }, onPress }: WeekStripProps) {
  return (
    <Pressable
      role="button"
      aria-label={`This week: ${done} of ${plural(goal, 'workout')}. Open history.`}
      onPress={onPress}
      style={({ pressed }) => [styles.strip, pressed && styles.pressed]}
    >
      {days.map((day) => (
        <DayMark key={day.day} {...day} />
      ))}
    </Pressable>
  );
}

type Look = { icon?: LucideIcon; iconColor?: ColorToken; fill?: ColorToken; line?: ColorToken };

// The brand colour, as in Figma: showing up is what Rizen is about.
const LOOKS: Record<WeekDay['state'], Look> = {
  trained: { icon: Check, iconColor: 'onPrimary', fill: 'primary' },
  // Done, but on another day
  'made up': { icon: Check, iconColor: 'primary', line: 'primary' },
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

  return (
    <View style={styles.day}>
      <View style={[styles.todayDot, isToday && styles.today]} />
      <AppText
        variant="bodyStrong"
        color={isToday ? 'text' : 'textTertiary'}
        maxFontSizeMultiplier={1.4}
      >
        {WEEKDAYS[weekdayOf(day)]?.charAt(0)}
      </AppText>
      <View
        style={[
          styles.circle,
          line && { borderColor: colors[line] },
          fill && { backgroundColor: colors[fill] },
        ]}
      >
        {Icon ? (
          <Icon
            // A check fills less of its frame than the other icons do.
            size={Icon === Check ? size.iconSmall : size.iconTiny}
            color={colors[iconColor]}
            strokeWidth={2.5}
          />
        ) : null}
        {!Icon && !line ? <View style={styles.quietDot} /> : null}
      </View>
    </View>
  );
}

const DAY_WIDTH = 38;
const CIRCLE_SIZE = 28;
const TODAY_DOT_SIZE = 5;
const QUIET_DOT_SIZE = 6;

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    width: DAY_WIDTH,
    alignItems: 'center',
    gap: 6,
  },
  todayDot: {
    width: TODAY_DOT_SIZE,
    height: TODAY_DOT_SIZE,
    borderRadius: radius.full,
  },
  today: {
    backgroundColor: colors.primary,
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
  quietDot: {
    width: QUIET_DOT_SIZE,
    height: QUIET_DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.textTertiary,
  },
  pressed: {
    opacity: 0.7,
  },
});
