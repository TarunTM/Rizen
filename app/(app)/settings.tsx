import { useFocusEffect, useRouter } from 'expo-router';
import FlaskConical from 'lucide-react-native/icons/flask-conical';
import Palette from 'lucide-react-native/icons/palette';
import Sunrise from 'lucide-react-native/icons/sunrise';
import { useCallback, useState, type ReactNode } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { useAccount } from '@/cloud/account';
import { canCount, useStatistics } from '@/cloud/statistics';
import { AccountSheet } from '@/components/AccountSheet';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { LogOutSheet } from '@/components/LogOutSheet';
import { Page } from '@/components/Page';
import { ProfileRow } from '@/components/ProfileRow';
import { ReminderSheet } from '@/components/ReminderSheet';
import { SettingsRow } from '@/components/SettingsRow';
import { Sheet, SheetRow } from '@/components/Sheet';
import {
  BellIcon,
  ChartIcon,
  DumbbellIcon,
  PersonIcon,
  PlanListIcon,
  ShieldIcon,
  StepsIcon,
  TargetIcon,
  WeightIcon,
} from '@/components/SolidIcons';
import { StatisticsSheet } from '@/components/StatisticsSheet';
import { isDemo, switchDemo } from '@/db/demoMode';
import { readRank } from '@/db/rewards';
import { DEFAULT_WEEKLY_GOAL, getPlanGoal, keepGoalOfWeek } from '@/db/schedule';
import { getUser, updateUser } from '@/db/user';
import { formatTime, toDay } from '@/lib/date';
import { formatNumber, plural } from '@/lib/format';
import { PRIVACY_POLICY } from '@/lib/links';
import { toMoment } from '@/lib/reminders';
import { DAYS_PER_WEEK } from '@/lib/week';
import { MIN_MINUTES, MIN_SETS } from '@/lib/xp';
import { useNotificationAccess } from '@/notifications/setup';
import { changeUnits, useUnits } from '@/stores/units';
import { showWelcome } from '@/stores/welcome';
import { screenPadding, spacing } from '@/theme';

const STEP_GOALS = [4000, 6000, 8000, 10_000, 12_000];

function readSettings() {
  const today = toDay(new Date());
  return { user: getUser(), planGoal: getPlanGoal(today), rank: readRank(today).rank };
}

/** You, and how the app works for you. Every change is saved at once. */
export default function SettingsScreen() {
  const router = useRouter();
  const [{ user, planGoal, rank }, setSettings] = useState(readSettings);
  const refresh = useCallback(() => setSettings(readSettings()), []);
  // You may come back with a new name, or another plan.
  useFocusEffect(refresh);
  const [sheet, setSheet] = useState<
    'goal' | 'steps' | 'units' | 'reminders' | 'account' | 'statistics' | 'log out' | null
  >(null);
  const units = useUnits();
  const email = useAccount((account) => account.email);
  const counting = useStatistics((statistics) => statistics.allowed === true);
  const canNotify = useNotificationAccess((state) => state.access === 'allowed');

  const { name, weeklyGoal, reminderTime, nudges, stepGoal } = user;

  const closeSheet = () => {
    setSheet(null);
    // What you chose in it
    refresh();
  };

  const chooseGoal = (goal: number | null) => {
    keepGoalOfWeek();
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
    <Page title="Settings" large>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <ProfileRow
          name={name}
          rank={rank}
          onPress={() => router.navigate('/edit-profile')}
        />

        <Section title="Preferences">
          <View>
            <SettingsRow
              icon={PlanListIcon}
              label="Your Splits"
              onPress={() => router.navigate('/plans')}
            />
            <SettingsRow
              icon={DumbbellIcon}
              label="Workout History"
              onPress={() => router.navigate('/history')}
            />
            <SettingsRow
              icon={TargetIcon}
              label="Weekly Goal"
              value={plural(weeklyGoal ?? planGoal ?? DEFAULT_WEEKLY_GOAL, 'workout')}
              onPress={() => setSheet('goal')}
            />
            <SettingsRow
              icon={StepsIcon}
              label="Daily Steps"
              value={formatNumber(stepGoal)}
              onPress={() => setSheet('steps')}
            />
            <SettingsRow
              icon={WeightIcon}
              label="Weights"
              value={units}
              onPress={() => setSheet('units')}
            />
            <SettingsRow
              icon={BellIcon}
              label="Reminders"
              value={reminders}
              onPress={() => setSheet('reminders')}
            />
          </View>
        </Section>

        <Section title="Account">
          <View>
            <SettingsRow
              icon={PersonIcon}
              label="Email"
              value={email ?? undefined}
              onPress={() => setSheet('account')}
            />
            <SettingsRow
              icon={ShieldIcon}
              label="Privacy Policy"
              onPress={() => Linking.openURL(PRIVACY_POLICY)}
            />
            {canCount ? (
              <SettingsRow
                icon={ChartIcon}
                label="Usage Statistics"
                value={counting ? 'On' : 'Off'}
                onPress={() => setSheet('statistics')}
              />
            ) : null}
          </View>
          <View style={styles.logOut}>
            <Button label="Log out" variant="secondary" onPress={() => setSheet('log out')} />
          </View>
        </Section>

        {__DEV__ ? (
          <Section title="Only while we build the app">
            <View>
              <SettingsRow
                icon={FlaskConical}
                label="Demo Data"
                value={isDemo ? 'On' : 'Off'}
                onPress={() => switchDemo(!isDemo)}
              />
              {isDemo ? (
                // Not with your own data: at the end it picks a plan for you.
                <SettingsRow
                  icon={Sunrise}
                  label="See the first questions"
                  onPress={showWelcome}
                />
              ) : null}
              <SettingsRow
                icon={Palette}
                label="See the components"
                onPress={() => router.navigate('/gallery')}
              />
            </View>
          </Section>
        ) : null}
      </ScrollView>

      <Sheet
        open={sheet === 'goal'}
        onClose={closeSheet}
        title="Weekly goal"
        text={`One workout a day counts, from ${MIN_MINUTES} minutes and ${MIN_SETS} sets. If your week is under way, a new goal starts on Monday.`}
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
        open={sheet === 'steps'}
        onClose={closeSheet}
        title="Daily steps"
        text="Your goal for a day. A small one that fits your life beats a big one."
      >
        {STEP_GOALS.map((goal) => (
          <SheetRow
            key={goal}
            label={`${formatNumber(goal)} steps`}
            selected={stepGoal === goal}
            onPress={() => {
              updateUser({ stepGoal: goal });
              closeSheet();
            }}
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
      <AccountSheet open={sheet === 'account'} email={email} onClose={closeSheet} />
      <StatisticsSheet open={sheet === 'statistics'} onClose={closeSheet} />
      <LogOutSheet open={sheet === 'log out'} onClose={closeSheet} />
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
    paddingHorizontal: screenPadding.tab,
  },
  section: {
    gap: spacing.sm,
  },
  logOut: {
    paddingTop: spacing.sm,
  },
});
