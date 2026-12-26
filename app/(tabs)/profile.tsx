import { useRouter } from 'expo-router';
import Settings from 'lucide-react-native/icons/settings';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgeGrid } from '@/components/BadgeGrid';
import { BadgeSheet } from '@/components/BadgeSheet';
import { BestSets } from '@/components/BestSets';
import { Card } from '@/components/Card';
import { HEADER_BUTTON_PADDING, HeaderButton } from '@/components/HeaderButton';
import { LevelCard } from '@/components/LevelCard';
import { LifetimeStats } from '@/components/LifetimeStats';
import { LinkButton } from '@/components/LinkButton';
import { Pressable } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { readProfile } from '@/db/profile';
import type { BadgeStatus } from '@/db/rewards';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { formatMonth } from '@/lib/date';
import { size, spacing, typography } from '@/theme';

/** The other ones are on their own page. */
const BEST_SETS_SHOWN = 5;

/** Who am I over time? */
export default function ProfileScreen() {
  const router = useRouter();
  const { name, lifetimeXp, firstDay, lifetime, bestStreak, badges, bestSets } =
    useDatabaseRead(readProfile);
  const [sheetOpen, setSheetOpen] = useState(false);
  /** The badge the sheet is about. Stays while the sheet slides away. */
  const [chosen, setChosen] = useState<BadgeStatus | null>(null);

  const mine = badges.filter(({ unlockedAt }) => unlockedAt !== null).length;
  const openSettings = () => router.navigate('/settings');

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.title}>
          <AppText variant="display" role="heading" numberOfLines={1} adjustsFontSizeToFit>
            {name ?? 'Profile'}
          </AppText>
          {firstDay ? (
            <AppText color="textSecondary">Training since {formatMonth(firstDay)}</AppText>
          ) : null}
          {name ? null : (
            <View style={styles.addName}>
              <LinkButton label="Add your name" onPress={openSettings} />
            </View>
          )}
        </View>
        <View style={styles.settings}>
          <HeaderButton icon={Settings} label="Settings" onPress={openSettings} />
        </View>
      </View>

      <View style={styles.cards}>
        <LevelCard lifetimeXp={lifetimeXp} />
        {firstDay ? (
          <LifetimeStats lifetime={lifetime} bestStreak={bestStreak} />
        ) : (
          <Card outlined>
            <AppText variant="cardTitle">Your numbers start here</AppText>
            <AppText color="textSecondary">
              Finish your first workout, and see it add up over time.
            </AppText>
          </Card>
        )}
      </View>

      <Section
        title="Badges"
        side={
          <AppText variant="chip" color="textSecondary">
            {mine} of {badges.length}
          </AppText>
        }
      >
        <BadgeGrid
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
          side={
            bestSets.length > BEST_SETS_SHOWN ? (
              <Pressable
                role="button"
                aria-label="View all PRs"
                onPress={() => router.navigate('/records')}
                style={({ pressed }) => [styles.link, pressed && styles.pressed]}
              >
                <AppText variant="chip" color="textSecondary">
                  View all
                </AppText>
              </Pressable>
            ) : null
          }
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
  /** Small, to the right of the title */
  side: ReactNode;
  children: ReactNode;
};

function Section({ title, side, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionTitle}>
        <AppText variant="heading" role="heading">
          {title}
        </AppText>
        {side}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  title: {
    flex: 1,
  },
  addName: {
    alignItems: 'flex-start',
    // Big enough to tap, but it looks like one more line of text.
    marginVertical: -spacing.ms,
  },
  settings: {
    // The icon, not the invisible frame around it, lines up with the title and the cards.
    marginTop: (typography.display.lineHeight - size.tapTarget) / 2,
    marginRight: -HEADER_BUTTON_PADDING,
  },
  cards: {
    gap: spacing.ms,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  link: {
    // Big enough to tap, without pushing the section below it down.
    minHeight: size.tapTarget,
    justifyContent: 'center',
    paddingLeft: spacing.lg,
    marginVertical: -(size.tapTarget - spacing.lg) / 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
