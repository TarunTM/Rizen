import Bell from 'lucide-react-native/icons/bell';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { ProgressBar } from '@/components/ProgressBar';
import { useNow } from '@/hooks/useNow';
import { formatClock } from '@/lib/date';
import { toProgress } from '@/lib/progress';
import { extendRest, nextSet, stopRest, type Session } from '@/lib/session';
import { formatSet } from '@/lib/sets';
import { askForNotifications, useNotificationAccess } from '@/notifications/setup';
import { changeSession } from '@/stores/session';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

type RestBarProps = {
  rest: NonNullable<Session['rest']>;
  session: Session;
  /** The open exercise, to say which set comes next */
  openId: string | null;
};

/** Counts down between two sets. Below the list, so you can already set up the next one. */
export function RestBar({ rest, session, openId }: RestBarProps) {
  const now = useNow(250);
  const units = useUnits();
  const canAsk = useNotificationAccess((state) => state.access === 'can ask');

  const left = Math.max(rest.endsAt - now, 0);
  const next = nextSet(session, openId);

  return (
    <View style={styles.bar}>
      <ProgressBar progress={toProgress(left, rest.endsAt - rest.startedAt)} color="flame" thin />
      <View style={styles.row}>
        <View style={styles.time}>
          <AppText variant="tag" color="textSecondary">
            REST
          </AppText>
          {/* Rounds up, so it starts at 1:30 and 0:00 means it is over. */}
          <AppText variant="stat" maxFontSizeMultiplier={1.3}>
            {formatClock(left + 999)}
          </AppText>
        </View>
        <View style={styles.next}>
          {next ? (
            <>
              <AppText variant="captionStrong" numberOfLines={1}>
                {next.item.exercise.name}
              </AppText>
              <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                Set {next.number} · {formatSet(next.set, units)}
              </AppText>
            </>
          ) : null}
        </View>
        <RestButton
          label="+30s"
          description="30 seconds more"
          repeat
          onPress={() => changeSession((s) => extendRest(s, 30))}
        />
        <RestButton label="Skip" description="Skip rest" onPress={() => changeSession(stopRest)} />
      </View>

      {canAsk ? (
        <Pressable
          role="button"
          onPress={askForNotifications}
          style={({ pressed }) => [styles.ask, pressed && styles.pressed]}
        >
          <Bell size={size.iconTiny} color={colors.primary} />
          <AppText variant="caption" color="textSecondary" style={styles.askText}>
            Get a signal when your rest is over, also with the screen off
          </AppText>
          <AppText variant="captionStrong" color="primary">
            Turn on
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

type RestButtonProps = {
  label: string;
  description: string;
  /** You can press it several times in a row. */
  repeat?: boolean;
  onPress: () => void;
};

function RestButton({ label, description, repeat, onPress }: RestButtonProps) {
  return (
    <Pressable
      repeat={repeat}
      role="button"
      aria-label={description}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <AppText variant="bodyStrong" maxFontSizeMultiplier={1.3}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
  },
  time: {
    // Keeps its width while the numbers change.
    minWidth: 62,
  },
  next: {
    flex: 1,
    gap: 2,
  },
  button: {
    minWidth: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.ms,
    borderRadius: radius.option,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  ask: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  askText: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
});
