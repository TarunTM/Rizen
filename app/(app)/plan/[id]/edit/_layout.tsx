import { Stack, useLocalSearchParams } from 'expo-router';

import { PlanBuilderProvider } from '@/stores/planBuilder';
import { colors } from '@/theme';

/** The three steps of the plan builder. They all work on the same plan. */
export default function PlanBuilderLayout() {
  // The rest days you chose in the first questions: "1356". 0 = Monday
  const { id, restDays } = useLocalSearchParams<{ id: string; restDays?: string }>();

  return (
    <PlanBuilderProvider planId={id} restDays={restDays ? [...restDays].map(Number) : undefined}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </PlanBuilderProvider>
  );
}
