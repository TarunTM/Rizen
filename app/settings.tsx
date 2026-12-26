import { useRouter } from 'expo-router';
import Bell from 'lucide-react-native/icons/bell';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Palette from 'lucide-react-native/icons/palette';
import Target from 'lucide-react-native/icons/target';
import User from 'lucide-react-native/icons/user';
import Weight from 'lucide-react-native/icons/weight';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Page } from '@/components/Page';
import { ReminderSheet } from '@/components/ReminderSheet';
import { SettingsRow } from '@/components/SettingsRow';
import { Sheet, SheetRow } from '@/components/Sheet';
import { TextField } from '@/components/TextField';
import { DEFAULT_WEEKLY_GOAL, getPlanGoal } from '@/db/schedule';
import { getUser, updateUser } from '@/db/user';
import { formatTime, toDay } from '@/lib/date';
import { plural } from '@/lib/format';
import { toMoment } from '@/lib/reminders';
import { DAYS_PER_WEEK } from '@/lib/week';
import { useNotificationAccess } from '@/notifications/setup';
import { changeUnits, useUnits } from '@/stores/units';
import { screenPadding, spacing } from '@/theme';

const readSettings = () => ({ user: getUser(), planGoal: getPlanGoal(toDay(new Date())) });

/** Your name, and how the app works for you. Every change is saved at once. */
export default function SettingsScreen() {
  const router = useRouter();
  const [{ user, planGoal }, setSettings] = useState(readSettings);
  const [sheet, setSheet] = useState<'goal' | 'units' | 'reminders' | null>(null);
  const units = useUnits();
  const canNotify = useNotificationAccess((state) => state.access === 'allowed');

  const { name, weeklyGoal, reminderTime, nudges } = user;

  const closeSheet = () => {
    setSheet(null);
    // What you chose in it
    setSettings(readSettings());
  };

  const rename = (text: string) => {
    updateUser({ name: text.trim() || null });
    // With the space you just typed: maybe a second name follows.
    setSettings((settings) => ({ ...settings, user: { ...settings.user, name: text } }));
  };

  const chooseGoal = (goal: number | null) => {
    updateUser({ weeklyGoal: goal });
    closeSheet();
  };

  const reminders = !canNotify
    ? 'Off'
    : reminderTime
      ? formatTime(toMoment(reminderTime))
      : nudges
        ? 'On'
        : 'Off';

  return (
    <Page title="Settings">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <Section title="Your name">
          <TextField
            label="Your name"
            placeholder="What should we call you?"
            icon={User}
            value={name ?? ''}
            onChangeText={rename}
            autoCapitalize="words"
            autoComplete="given-name"
            maxLength={30}
            returnKeyType="done"
          />
        </Section>

        <Section title="Preferences">
          <View>
            <SettingsRow
              icon={Target}
              label="Weekly goal"
              value={plural(weeklyGoal ?? planGoal ?? DEFAULT_WEEKLY_GOAL, 'workout')}
              onPress={() => setSheet('goal')}
            />
            <SettingsRow
              icon={Weight}
              label="Weights"
              value={units}
              onPress={() => setSheet('units')}
            />
            <SettingsRow
              icon={Bell}
              label="Reminders"
              value={reminders}
              onPress={() => setSheet('reminders')}
            />
            <SettingsRow
              icon={Dumbbell}
              label="Workout history"
              onPress={() => router.navigate('/history')}
            />
          </View>
        </Section>

        {__DEV__ ? (
          <Section title="Only while we build the app">
            <SettingsRow
              icon={Palette}
              label="See the components"
              onPress={() => router.navigate('/gallery')}
            />
          </Section>
        ) : null}
      </ScrollView>

      <Sheet
        open={sheet === 'goal'}
        onClose={closeSheet}
        title="Weekly goal"
        text="From Monday to Sunday. Every workout you finish counts."
      >
        <SheetRow
          label={
            planGoal === null
              ? `Without a plan: ${plural(DEFAULT_WEEKLY_GOAL, 'workout')}`
              : `Same as my plan: ${plural(planGoal, 'workout')}`
          }
          selected={weeklyGoal === null}
          onPress={() => chooseGoal(null)}
        />
        {DAYS_PER_WEEK.map((count) => (
          <SheetRow
            key={count}
            label={plural(count, 'workout')}
            selected={weeklyGoal === count}
            onPress={() => chooseGoal(count)}
          />
        ))}
      </Sheet>

      <Sheet
        open={sheet === 'units'}
        onClose={closeSheet}
        title="Weights"
        text="Everything you logged before is converted for you."
      >
        <SheetRow
          label="Kilograms (kg)"
          selected={units === 'kg'}
          onPress={() => {
            changeUnits('kg');
            closeSheet();
          }}
        />
        <SheetRow
          label="Pounds (lb)"
          selected={units === 'lb'}
          onPress={() => {
            changeUnits('lb');
            closeSheet();
          }}
        />
      </Sheet>

      <ReminderSheet open={sheet === 'reminders'} onClose={closeSheet} />
    </Page>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="bodyStrong" color="textSecondary" role="heading">
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
  section: {
    gap: spacing.sm,
  },
});
