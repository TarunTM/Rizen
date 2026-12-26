import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import Play from 'lucide-react-native/icons/play';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Page } from '@/components/Page';
import { PlanDayCard } from '@/components/PlanDayCard';
import { PlanMenu } from '@/components/PlanMenu';
import { Tag } from '@/components/Tag';
import { getLastDoneDay, getPlan, setCurrentPlan } from '@/db/plans';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { useStartWorkout } from '@/hooks/useStartWorkout';
import { capitalize, plural } from '@/lib/format';
import { planProgress } from '@/lib/planProgress';
import { formatWeekdays, toWorkoutDays } from '@/lib/week';
import { screenPadding, spacing } from '@/theme';

/** Everything in one plan. */
export default function PlanScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { plan, lastDone } = useDatabaseRead(
    useCallback(() => ({ plan: getPlan(id), lastDone: getLastDoneDay(id) }), [id]),
  );

  const { label, start } = useStartWorkout();

  if (!plan) return <Redirect href="/plans" />;

  const { next } = planProgress(lastDone, plan.days.length);

  const follow = () => {
    setCurrentPlan(plan.id);
    // The Plans tab shows it at the top right away.
    router.dismissTo('/plans');
  };

  return (
    <Page
      title="Plan"
      action={<PlanMenu plan={plan} />}
      bottom={
        plan.isCurrent ? (
          <Button label={label} icon={Play} solidIcon onPress={start} />
        ) : (
          <Button label="Set as current plan" icon={Check} onPress={follow} />
        )
      }
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          {plan.isCurrent ? (
            <View style={styles.tag}>
              <Tag label="ACTIVE" variant="active" />
            </View>
          ) : null}
          <AppText variant="display" role="heading">
            {plan.name}
          </AppText>
          <AppText color="textSecondary">
            {plural(plan.daysPerWeek, 'day')} / week · {capitalize(plan.goal)}
          </AppText>
          <AppText color="textSecondary">
            You train on {formatWeekdays(toWorkoutDays(plan.restDays))}
          </AppText>
        </View>

        {plan.days.map((day) => (
          <PlanDayCard
            key={day.id}
            day={day}
            next={plan.isCurrent && day.dayIndex === next}
            onOpenExercise={(exerciseId) =>
              router.navigate({ pathname: '/exercises/[id]', params: { id: exerciseId } })
            }
          />
        ))}
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.ms,
    paddingTop: spacing.ms,
    paddingBottom: spacing.lg,
    paddingHorizontal: screenPadding.page,
  },
  heading: {
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  tag: {
    paddingBottom: spacing.xs,
  },
});
