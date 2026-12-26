import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { DayField } from '@/components/DayField';
import { Page } from '@/components/Page';
import { StepsIcon } from '@/components/SolidIcons';
import { StepsChart } from '@/components/StepsChart';
import { getSteps, saveDay } from '@/db/daily';
import { getUser } from '@/db/user';
import { parseSteps } from '@/lib/daily';
import { addDays, formatPastDay, toDay } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { screenPadding, spacing } from '@/theme';

const DAYS_SHOWN = 7;

/** Your steps of the day, typed over from your phone or watch. */
export default function StepsScreen() {
  const router = useRouter();
  const [today] = useState(() => toDay(new Date()));
  const [day, setDay] = useState(today);
  const [, reload] = useState(0);
  const [goal] = useState(() => getUser().stepGoal);

  const to = day > addDays(today, -DAYS_SHOWN) ? today : day;
  const from = addDays(to, 1 - DAYS_SHOWN);
  const steps = getSteps(from, to);
  const days = Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const shown = addDays(from, index);
    return { day: shown, steps: steps.find((entry) => entry.day === shown)?.value ?? null };
  });
  const saved = steps.find((entry) => entry.day === day)?.value;

  const save = (value: number | null) => {
    saveDay(day, { steps: value });
    // Today is done: back to where you came from. Filling in older days, you stay here.
    if (day === today && value !== null && router.canGoBack()) router.back();
    else reload((count) => count + 1);
  };

  return (
    <Page title="Steps">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <DayField
          key={`${day} ${saved ?? ''}`}
          day={day}
          today={today}
          onDay={setDay}
          label="Steps"
          icon={StepsIcon}
          saved={saved === undefined ? '' : formatNumber(saved)}
          placeholder="Steps so far"
          parse={parseSteps}
          hint="Type the number of steps, for example 8,000."
          onSave={save}
        />

        <Card outlined style={styles.card}>
          <View>
            <AppText variant="bodyStrong" color="textSecondary">
              {formatPastDay(day, today)}
            </AppText>
            <AppText variant="display">
              {saved === undefined ? '–' : formatNumber(saved)}
            </AppText>
            <AppText color="textSecondary">Goal {formatNumber(goal)}. Change it in Settings.</AppText>
          </View>
          <StepsChart days={days} goal={goal} selected={day} onSelect={setDay} />
        </Card>

        <AppText variant="caption" color="textSecondary">
          Your phone or watch counts your steps. For now you type the number over from there.
        </AppText>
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
});
