import { useRouter } from 'expo-router';
import Search from 'lucide-react-native/icons/search';
import { StyleSheet, View } from 'react-native';

import { AddTile } from '@/components/AddTile';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { CurrentPlanCard } from '@/components/CurrentPlanCard';
import { IconButton } from '@/components/IconButton';
import { OwnPlanCard } from '@/components/OwnPlanCard';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { StarterPlanCard } from '@/components/StarterPlanCard';
import { getLastDoneDay, getPlans } from '@/db/plans';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { useStartWorkout } from '@/hooks/useStartWorkout';
import { spacing } from '@/theme';

function readPlans() {
  const plans = getPlans();
  const current = plans.find((plan) => plan.isCurrent);
  // The current plan has its own card at the top.
  const others = plans.filter((plan) => !plan.isCurrent);

  return {
    current,
    lastDone: current ? getLastDoneDay(current.id) : null,
    own: others.filter((plan) => plan.source === 'user'),
    starters: others.filter((plan) => plan.source === 'starter'),
  };
}

/** Which plan am I following, and which others are there? */
export default function PlansScreen() {
  const router = useRouter();
  const { current, lastDone, own, starters } = useDatabaseRead(readPlans);
  const { label, start } = useStartWorkout();

  const open = (id: string) => router.navigate({ pathname: '/plan/[id]', params: { id } });
  const edit = (id: string) => router.navigate({ pathname: '/plan/[id]/edit', params: { id } });

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <AppText variant="display" role="heading" style={styles.title}>
          Workout Plans
        </AppText>
        <IconButton
          icon={Search}
          label="Search exercises"
          onPress={() => router.navigate('/exercises')}
        />
      </View>

      {current ? (
        <CurrentPlanCard
          plan={current}
          lastDone={lastDone}
          onOpen={() => open(current.id)}
          startLabel={label}
          onStart={start}
        />
      ) : (
        <Card>
          <AppText variant="cardTitle">Pick a plan to get going</AppText>
          <AppText color="textSecondary">
            Choose a starter plan below, or create your own.
          </AppText>
        </Card>
      )}

      <Section title="Created by you">
        {inPairs([...own, null]).map((pair, index) => (
          <View key={index} style={styles.pair}>
            {pair.map((plan) =>
              plan ? (
                <OwnPlanCard
                  key={plan.id}
                  plan={plan}
                  onOpen={() => open(plan.id)}
                  onEdit={() => edit(plan.id)}
                />
              ) : (
                <AddTile key="new" label="Create plan" onPress={() => edit('new')} />
              ),
            )}
          </View>
        ))}
      </Section>

      <Section title="Starter plans">
        {starters.map((plan) => (
          <StarterPlanCard key={plan.id} plan={plan} onOpen={() => open(plan.id)} />
        ))}
      </Section>
    </Screen>
  );
}

/** [a, b, c] becomes [[a, b], [c]]: one that is left over gets the whole width. */
function inPairs<T>(items: T[]): T[][] {
  return items.flatMap((_, index) => (index % 2 === 0 ? [items.slice(index, index + 2)] : []));
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  pair: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
});
