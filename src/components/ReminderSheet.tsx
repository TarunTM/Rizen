import Minus from 'lucide-react-native/icons/minus';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { IconButton } from '@/components/IconButton';
import { Sheet } from '@/components/Sheet';
import { SwitchRow } from '@/components/SwitchRow';
import { getUser, updateUser } from '@/db/user';
import { formatTime } from '@/lib/date';
import { stepTime, SUGGESTED_TIMES, toMoment, type ClockTime } from '@/lib/reminders';
import { updateReminders } from '@/notifications/reminders';
import { askForNotifications, useNotificationAccess } from '@/notifications/setup';
import { size, spacing } from '@/theme';

type ReminderSheetProps = { open: boolean; onClose: () => void };

/** When may the phone write to you? Opens from the bell on Home and from the settings. */
export function ReminderSheet({ open, onClose }: ReminderSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Reminders"
      text="Never more than one a day, and none if you already trained."
    >
      <ReminderSettings />
    </Sheet>
  );
}

const DEFAULT_TIME: ClockTime = '18:00';

function ReminderSettings() {
  const [{ reminderTime, nudges }, setUser] = useState(getUser);
  const access = useNotificationAccess((state) => state.access);

  const change = (changes: { reminderTime?: ClockTime | null; nudges?: boolean }) => {
    updateUser(changes);
    setUser((user) => ({ ...user, ...changes }));
    updateReminders();
  };
  const setTime = (time: ClockTime | null) => change({ reminderTime: time });

  return (
    <View style={styles.content}>
      {access === 'can ask' || access === 'blocked' ? (
        <View style={styles.off}>
          <AppText color="textSecondary">Notifications are off for this app.</AppText>
          <Button
            label="Turn on notifications"
            compact
            flat
            // After saying no twice, Android only lets you change it in its own settings.
            onPress={access === 'can ask' ? askForNotifications : () => Linking.openSettings()}
          />
        </View>
      ) : null}

      <SwitchRow
        label="Workout reminder"
        text="On your workout days"
        value={reminderTime !== null}
        onChange={(on) => setTime(on ? DEFAULT_TIME : null)}
      />

      {reminderTime !== null ? (
        <View style={styles.time}>
          <View style={styles.stepper}>
            <IconButton
              icon={Minus}
              label="15 minutes earlier"
              repeat
              onPress={() => setTime(stepTime(reminderTime, -1))}
            />
            <AppText variant="stat" aria-live="polite">
              {formatTime(toMoment(reminderTime))}
            </AppText>
            <IconButton
              icon={Plus}
              label="15 minutes later"
              repeat
              onPress={() => setTime(stepTime(reminderTime, 1))}
            />
          </View>
          <View style={styles.chips}>
            {SUGGESTED_TIMES.map((time) => (
              <Chip
                key={time}
                label={formatTime(toMoment(time))}
                selected={time === reminderTime}
                onPress={() => setTime(time)}
              />
            ))}
          </View>
        </View>
      ) : null}

      <SwitchRow
        label="After a missed workout"
        text="One message the day after, to get you back in"
        value={nudges}
        onChange={(on) => change({ nudges: on })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
  },
  off: {
    gap: spacing.ms,
    paddingVertical: spacing.sm,
  },
  time: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  stepper: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
});
