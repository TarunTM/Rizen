import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import Snowflake from 'lucide-react-native/icons/snowflake';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Sheet } from '@/components/Sheet';
import { StatGrid } from '@/components/StatGrid';
import { formatComingDay, weekdayOf, type Day } from '@/lib/date';
import { plural } from '@/lib/format';
import { MAX_FREEZES, type Streak } from '@/lib/streak';
import { WEEKDAYS } from '@/lib/week';
import { colors, radius, size, spacing } from '@/theme';

type StreakSheetProps = {
  open: boolean;
  onClose: () => void;
  streak: Streak;
  today: Day;
};

/** What the streak counts, and how it survives a bad week. */
export function StreakSheet({ open, onClose, streak, today }: StreakSheetProps) {
  const { current, best, freezes } = streak;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your streak"
      text="Every day on plan adds one: a workout on a workout day, or rest on a rest day."
    >
      <View style={styles.content}>
        <StatGrid
          stats={[
            { label: 'Now', value: plural(current, 'day'), color: 'flame' },
            { label: 'Best', value: plural(best, 'day') },
          ]}
        />
        <Freezes left={freezes} />
        <View style={styles.rule}>
          <CalendarCheck size={size.iconMedium} color={colors.textSecondary} />
          <View style={styles.text}>
            <AppText variant="rowTitle">Missed a workout?</AppText>
            <AppText color="textSecondary">
              {streak.open
                ? describeOpen(streak.open, today)
                : 'Do it on your next rest day, and both days count.'}
            </AppText>
          </View>
        </View>
      </View>
    </Sheet>
  );
}

function describeOpen({ missed, catchUp }: { missed: Day; catchUp: Day }, today: Day): string {
  const when = catchUp === today ? 'today' : formatComingDay(catchUp, today);
  return `${WEEKDAYS[weekdayOf(missed)]} can still count. Train ${when}, and both days are in.`;
}

/** How many you have left, and what they do. Only here: Home shows just the streak. */
function Freezes({ left }: { left: number }) {
  return (
    <Card outlined>
      <View style={styles.freezes}>
        <AppText variant="cardTitle" style={styles.text}>
          {left > 0 ? `${plural(left, 'streak freeze')} left` : 'No streak freezes right now'}
        </AppText>
        <View aria-hidden style={styles.flakes}>
          {Array.from({ length: MAX_FREEZES }, (_, index) => (
            <View key={index} style={[styles.flake, index < left && styles.flakeLeft]}>
              <Snowflake
                size={size.iconSmall}
                color={index < left ? colors.info : colors.textTertiary}
              />
            </View>
          ))}
        </View>
      </View>
      <AppText color="textSecondary">
        Miss a workout, and a freeze saves your streak by itself. Every full week on plan earns you
        one, up to {MAX_FREEZES}.
      </AppText>
    </Card>
  );
}

const FLAKE_SIZE = 32;

const styles = StyleSheet.create({
  content: {
    gap: spacing.ml,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  freezes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  flakes: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flake: {
    width: FLAKE_SIZE,
    height: FLAKE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  flakeLeft: {
    backgroundColor: colors.infoFaint,
  },
  rule: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
});
