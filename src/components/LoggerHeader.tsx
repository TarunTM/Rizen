import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { IconButton } from '@/components/IconButton';
import { PillButton } from '@/components/PillButton';
import { ProgressBar } from '@/components/ProgressBar';
import { useNow } from '@/hooks/useNow';
import { formatClock } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { totalsOf, type Session } from '@/lib/session';
import { toUnits } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { screenPadding, spacing } from '@/theme';

type LoggerHeaderProps = {
  session: Session;
  /** Back to the app. The workout goes on: a bar above the tabs leads back to it. */
  onLeave: () => void;
  onFinish: () => void;
};

/** Name, time, volume and sets. Stays in place while the exercises scroll. */
export function LoggerHeader({ session, onLeave, onFinish }: LoggerHeaderProps) {
  const units = useUnits();
  const { done, total, volume } = totalsOf(session);

  return (
    <View>
      <View style={styles.titleRow}>
        <IconButton icon={ChevronDown} label="Back to the app" onPress={onLeave} />
        <AppText variant="heading" role="heading" numberOfLines={1} style={styles.title}>
          {session.name}
        </AppText>
        <PillButton label="Finish" variant="outline" onPress={onFinish} />
      </View>

      <View style={styles.stats}>
        <Clock startedAt={session.startedAt} />
        <Stat value={formatNumber(toUnits(volume, units))} label={`Volume (${units})`} />
        <Stat value={`${done} / ${total}`} label="Sets" />
      </View>
      <ProgressBar progress={toProgress(done, total)} thin />
    </View>
  );
}

/** Its own component, so only the time redraws every second. */
function Clock({ startedAt }: { startedAt: number }) {
  const now = useNow();
  return <Stat value={formatClock(now - startedAt)} label="Time" />;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View accessible style={styles.stat}>
      <AppText variant="stat" numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {value}
      </AppText>
      <AppText variant="tag" color="textSecondary" style={styles.statLabel}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: screenPadding.tab,
  },
  title: {
    flex: 1,
  },
  stats: {
    flexDirection: 'row',
    paddingTop: spacing.xs,
    paddingBottom: spacing.ms,
    paddingHorizontal: screenPadding.tab,
  },
  stat: {
    flex: 1,
    gap: 2,
  },
  statLabel: {
    letterSpacing: 0.1,
    textTransform: 'uppercase',
  },
});
