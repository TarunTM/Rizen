import { Stack, useLocalSearchParams } from 'expo-router';

import { PlanBuilderProvider } from '@/stores/planBuilder';
import { colors } from '@/theme';

/** The three steps of the plan builder. They all work on the same plan. */
export default function PlanBuilderLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <PlanBuilderProvider planId={id}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </PlanBuilderProvider>
  );
}
