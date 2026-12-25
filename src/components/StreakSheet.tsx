import type { LucideIcon } from 'lucide-react-native';
import CalendarCheck from 'lucide-react-native/icons/calendar-check';
import Snowflake from 'lucide-react-native/icons/snowflake';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Sheet } from '@/components/Sheet';
import { StatGrid } from '@/components/StatGrid';
import { formatComingDay, weekdayOf, type Day } from '@/lib/date';
import { plural } from '@/lib/format';
import { MAX_FREEZES, type Streak } from '@/lib/streak';
import { WEEKDAYS } from '@/lib/week';
import { colors, size, spacing } from '@/theme';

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
        <Rule
          icon={CalendarCheck}
          title="Missed a workout?"
          text={
            streak.open
              ? describeOpen(streak.open, today)
              : 'Do it on your next rest day, and both days count.'
          }
        />
        <Rule
          icon={Snowflake}
          title={`Freezes: ${freezes} of ${MAX_FREEZES}`}
          text="A full week on plan earns you one. It saves your streak when you miss a workout."
        />
      </View>
    </Sheet>
  );
}

function describeOpen({ missed, catchUp }: { missed: Day; catchUp: Day }, today: Day): string {
  const when = catchUp === today ? 'today' : formatComingDay(catchUp, today);
  return `${WEEKDAYS[weekdayOf(missed)]} can still count. Train ${when}, and both days are in.`;
}

type RuleProps = { icon: LucideIcon; title: string; text: string };

function Rule({ icon: Icon, title, text }: RuleProps) {
  return (
    <View style={styles.rule}>
      <Icon size={size.iconMedium} color={colors.info} />
      <View style={styles.text}>
        <AppText variant="rowTitle">{title}</AppText>
        <AppText color="textSecondary">{text}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.ml,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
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
