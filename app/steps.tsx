import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { DayField, DayPicker } from '@/components/DayField';
import { Page } from '@/components/Page';
import { StepsIcon } from '@/components/SolidIcons';
import { StepCounterCard } from '@/components/StepCounterCard';
import { StepsChart } from '@/components/StepsChart';
import { onBackgroundChange } from '@/db/backgroundChanges';
import { getSteps, saveDay } from '@/db/daily';
import { getUser } from '@/db/user';
import { openHealthConnect, updateSteps, useStepCounter } from '@/health/stepCounter';
import { parseSteps } from '@/lib/daily';
import { addDays, formatPastDay, toDay } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { screenPadding, spacing } from '@/theme';

const DAYS_SHOWN = 7;

/** Your steps of the day, counted by your phone. Or typed in, if it can't. */
export default function StepsScreen() {
  const router = useRouter();
  const [today] = useState(() => toDay(new Date()));
  const [day, setDay] = useState(today);
  const [, reload] = useState(0);
  const [goal] = useState(() => getUser().stepGoal);
  const counter = useStepCounter((state) => state.status);
  const counting = counter === 'on';

  useEffect(() => {
    // You may have walked since the app came into view.
    updateSteps();
    return onBackgroundChange(() => reload((count) => count + 1));
  }, []);

  const to = day > addDays(today, -DAYS_SHOWN) ? today : day;
  const from = addDays(to, 1 - DAYS_SHOWN);
  const steps = getSteps(from, to);
  const days = Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const shown = addDays(from, index);
    return { day: shown, steps: steps.find((entry) => entry.day === shown)?.value ?? null };
  });
  const saved = steps.find((entry) => entry.day === day);
  const shown = saved?.value ?? (counting && day === today ? 0 : undefined);
  const typed = saved?.typed == null ? '' : formatNumber(saved.typed);
  // A day your phone counted needs no typing. What you typed yourself, you can always change.
  const canType = !counting || (saved ? saved.typed !== null : day !== today);

  const save = (value: number | null) => {
    saveDay(day, { steps: value });
    // Today is done: back to where you came from. Filling in older days, you stay here.
    if (day === today && value !== null && router.canGoBack()) router.back();
    else reload((count) => count + 1);
  };

  return (
    <Page title="Steps">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <StepCounterCard />

        {canType ? (
          <DayField
            key={`${day} ${typed}`}
            day={day}
            today={today}
            onDay={setDay}
            label="Steps"
            icon={StepsIcon}
            autoFocus={counter === 'unavailable'}
            saved={typed}
            placeholder={day === today ? 'Steps so far' : 'Steps'}
            parse={parseSteps}
            hint="Type the number of steps, for example 8,000."
            onSave={save}
          />
        ) : (
          <DayPicker day={day} today={today} onDay={setDay} />
        )}

        <Card outlined style={styles.card}>
          <View>
            <AppText variant="bodyStrong" color="textSecondary">
              {formatPastDay(day, today)}
            </AppText>
            <AppText variant="display">{shown === undefined ? '–' : formatNumber(shown)}</AppText>
            <AppText color="textSecondary">Goal {formatNumber(goal)}. Change it in Settings.</AppText>
          </View>
          <StepsChart days={days} goal={goal} selected={day} onSelect={setDay} />
        </Card>

        {counting ? (
          <View style={styles.source}>
            <AppText variant="caption" color="textSecondary">
              Counted by your phone and kept in Health Connect. There you choose what Rizen may see.
            </AppText>
            <Button
              label="Open Health Connect"
              variant="secondary"
              compact
              onPress={openHealthConnect}
            />
          </View>
        ) : counter === 'unavailable' ? (
          <AppText variant="caption" color="textSecondary">
            Your phone or watch counts your steps. Type the number over from there.
          </AppText>
        ) : null}
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
  card: {
    gap: spacing.md,
  },
  source: {
    gap: spacing.md,
  },
});
