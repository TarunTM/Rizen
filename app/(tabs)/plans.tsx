import { useRouter } from 'expo-router';
import Plus from 'lucide-react-native/icons/plus';
import Search from 'lucide-react-native/icons/search';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { CurrentPlanCard } from '@/components/CurrentPlanCard';
import { IconButton } from '@/components/IconButton';
import { OwnPlanCard } from '@/components/OwnPlanCard';
import { PillButton } from '@/components/PillButton';
import { Screen } from '@/components/Screen';
import { StarterPlanCard } from '@/components/StarterPlanCard';
import { getLastDoneDay, getPlans } from '@/db/plans';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { useStartWorkout } from '@/hooks/useStartWorkout';
import { screenPadding, size, spacing } from '@/theme';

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
    <View style={styles.page}>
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

        <Section title="Current plan">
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
        </Section>

        {own.length > 0 ? (
          <Section title="Created by you">
            {inPairs(own).map(([left, right]) => (
              <View key={left.id} style={styles.pair}>
                <OwnPlanCard plan={left} onOpen={() => open(left.id)} onEdit={() => edit(left.id)} />
                {right ? (
                  <OwnPlanCard
                    plan={right}
                    onOpen={() => open(right.id)}
                    onEdit={() => edit(right.id)}
                  />
                ) : (
                  <View style={styles.empty} />
                )}
              </View>
            ))}
          </Section>
        ) : null}

        <Section title="Starter plans">
          {starters.map((plan) => (
            <StarterPlanCard key={plan.id} plan={plan} onOpen={() => open(plan.id)} />
          ))}
        </Section>
      </Screen>

      <View style={styles.create}>
        <PillButton
          label="Create plan"
          variant="outline"
          icon={Plus}
          size="large"
          onPress={() => edit('new')}
        />
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" color="textSecondary" role="heading">
        {title}
      </AppText>
      <View style={styles.cards}>{children}</View>
    </View>
  );
}

/** [a, b, c] becomes [[a, b], [c, undefined]] */
function inPairs<T>(items: T[]): [T, T | undefined][] {
  return items.flatMap((item, index) => (index % 2 === 0 ? [[item, items[index + 1]]] : []));
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  content: {
    // Room to scroll the last card out from under the floating button
    paddingBottom: size.tapTarget + 2 * spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  section: {
    gap: spacing.ms,
  },
  cards: {
    gap: spacing.ms,
    // Cards sit closer to the edge of the screen than text.
    marginHorizontal: screenPadding.tabCard - screenPadding.tab,
  },
  pair: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
  empty: {
    flex: 1,
  },
  create: {
    position: 'absolute',
    right: screenPadding.tabCard,
    bottom: spacing.lg,
  },
});
