import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { BestSets } from '@/components/BestSets';
import { Page } from '@/components/Page';
import { Section } from '@/components/Section';
import { getBestSets } from '@/db/history';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { capitalize } from '@/lib/format';
import { MUSCLE_GROUPS, muscleGroupOf } from '@/lib/muscles';
import { screenPadding, spacing } from '@/theme';

/** Your best set of every exercise you ever did. */
export default function RecordsScreen() {
  const router = useRouter();
  const bestSets = useDatabaseRead(getBestSets);

  const groups = MUSCLE_GROUPS.map((group) => ({
    group,
    own: bestSets.filter(({ exercise }) => muscleGroupOf(exercise.muscle) === group),
  })).filter(({ own }) => own.length > 0);

  return (
    <Page title="All-time PRs">
      <ScrollView contentContainerStyle={styles.content}>
        <AppText color="textSecondary">
          Your heaviest set of each exercise. The 1-rep max is an estimate of what you could lift
          once.
        </AppText>
        {groups.map(({ group, own }) => (
          <Section key={group} title={capitalize(group)}>
            <BestSets
              bestSets={own}
              onOpen={(id) => router.navigate(`/history/${id}`)}
            />
          </Section>
        ))}
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.ml,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
});
