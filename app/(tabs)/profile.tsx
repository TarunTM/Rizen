import { useRouter } from 'expo-router';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgeRow } from '@/components/BadgeRow';
import { BadgeSheet } from '@/components/BadgeSheet';
import { BestSets } from '@/components/BestSets';
import { Card } from '@/components/Card';
import { LifetimeStats } from '@/components/LifetimeStats';
import { Pressable } from '@/components/Pressable';
import { ProfileHeader } from '@/components/ProfileHeader';
import { Screen } from '@/components/Screen';
import { readProfile } from '@/db/profile';
import type { BadgeStatus } from '@/db/rewards';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { rankOf } from '@/lib/ranks';
import { levelOf } from '@/lib/xp';
import { colors, size, spacing } from '@/theme';

/** The other ones are on their own page. */
const BEST_SETS_SHOWN = 5;

/** Who am I over time? */
export default function ProfileScreen() {
  const router = useRouter();
  const { name, lifetimeXp, firstDay, plan, workouts, bestStreak, badges, bestSets } =
    useDatabaseRead(readProfile);
  const { level } = levelOf(lifetimeXp);
  const rank = rankOf(level, firstDay !== null);
  const [sheetOpen, setSheetOpen] = useState(false);
  /** The badge the sheet is about. Stays while the sheet slides away. */
  const [chosen, setChosen] = useState<BadgeStatus | null>(null);

  return (
    <Screen contentStyle={styles.content}>
      <ProfileHeader
        name={name}
        level={level}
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
        label="View all achievements"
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
          label="View all PRs"
          onOpen={() => router.navigate('/records')}
        >
          <BestSets
            bestSets={bestSets.slice(0, BEST_SETS_SHOWN)}
            onOpen={(id) => router.navigate(`/history/${id}`)}
          />
        </Section>
      ) : null}

      <BadgeSheet open={sheetOpen} onClose={() => setSheetOpen(false)} status={chosen} />
    </Screen>
  );
}

type SectionProps = {
  title: string;
  /** What screen readers say about the title: it opens the whole list. */
  label: string;
  onOpen: () => void;
  children: ReactNode;
};

function Section({ title, label, onOpen, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <Pressable
        role="button"
        aria-label={label}
        onPress={onOpen}
        style={({ pressed }) => [styles.sectionTitle, pressed && styles.pressed]}
      >
        <AppText variant="heading">{title}</AppText>
        <ChevronRight size={size.iconSmall} color={colors.textSecondary} />
      </Pressable>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    // Big enough to tap, without pushing the sections apart.
    minHeight: size.tapTarget,
    marginTop: -spacing.ms,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pressed: {
    opacity: 0.7,
  },
});
