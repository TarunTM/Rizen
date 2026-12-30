import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgeRow } from '@/components/BadgeRow';
import { BadgeSheet } from '@/components/BadgeSheet';
import { BestSets } from '@/components/BestSets';
import { Card } from '@/components/Card';
import { LifetimeStats } from '@/components/LifetimeStats';
import { PastRanks } from '@/components/PastRanks';
import { ProfileHeader } from '@/components/ProfileHeader';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { readProfile } from '@/db/profile';
import type { BadgeStatus } from '@/db/rewards';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { spacing } from '@/theme';

/** The other ones are on their own page. */
const BEST_SETS_SHOWN = 5;

/** Who am I over time? */
export default function ProfileScreen() {
  const router = useRouter();
  const { name, rank, pastRanks, firstDay, plan, workouts, bestStreak, badges, bestSets } =
    useDatabaseRead(readProfile);
  const [sheetOpen, setSheetOpen] = useState(false);
  /** The badge the sheet is about. Stays while the sheet slides away. */
  const [chosen, setChosen] = useState<BadgeStatus | null>(null);

  return (
    <Screen contentStyle={styles.content}>
      <ProfileHeader
        name={name}
        firstDay={firstDay}
        plan={plan}
        onSearch={() => router.navigate('/exercises')}
        onSettings={() => router.navigate('/settings')}
        onEdit={() => router.navigate('/edit-profile')}
        onHistory={() => router.navigate('/history')}
        onPlan={(id) => router.navigate(`/plan/${id}`)}
      />

      {rank ? (
        <LifetimeStats workouts={workouts} bestStreak={bestStreak} rank={rank} />
      ) : (
        <Card>
          <AppText variant="cardTitle">Your numbers start here</AppText>
          <AppText color="textSecondary">
            Finish your first workout, and see it add up over time.
          </AppText>
        </Card>
      )}

      <Section
        title="Achievements"
        openLabel="View all achievements"
        onOpen={() => router.navigate('/badges')}
      >
        <BadgeRow
          badges={badges}
          onOpen={(badge) => {
            setChosen(badge);
            setSheetOpen(true);
          }}
        />
      </Section>

      {bestSets.length > 0 ? (
        <Section
          title="All-time PRs"
          openLabel="View all PRs"
          onOpen={() => router.navigate('/records')}
        >
          <BestSets
            bestSets={bestSets.slice(0, BEST_SETS_SHOWN)}
            onOpen={(id) => router.navigate(`/history/${id}`)}
          />
        </Section>
      ) : null}

      {pastRanks.length > 0 ? (
        <Section title="Past seasons">
          <PastRanks ranks={pastRanks} />
        </Section>
      ) : null}

      <BadgeSheet open={sheetOpen} onClose={() => setSheetOpen(false)} status={chosen} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
});
