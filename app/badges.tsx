import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgeGrid } from '@/components/BadgeGrid';
import { BadgeSheet } from '@/components/BadgeSheet';
import { Page } from '@/components/Page';
import { readBadges, type BadgeStatus } from '@/db/rewards';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { screenPadding, spacing } from '@/theme';

/** All badges with their names, and how far you are. */
export default function BadgesScreen() {
  const badges = useDatabaseRead(readBadges);
  const [sheetOpen, setSheetOpen] = useState(false);
  /** The badge the sheet is about. Stays while the sheet slides away. */
  const [chosen, setChosen] = useState<BadgeStatus | null>(null);

  const mine = badges.filter(({ unlockedAt }) => unlockedAt !== null).length;

  return (
    <Page title="Achievements">
      <ScrollView contentContainerStyle={styles.content}>
        <AppText color="textSecondary">
          {mine} of {badges.length} are yours. Tap one to see what it stands for.
        </AppText>
        <BadgeGrid
          badges={badges}
          onOpen={(badge) => {
            setChosen(badge);
            setSheetOpen(true);
          }}
        />
      </ScrollView>
      <BadgeSheet open={sheetOpen} onClose={() => setSheetOpen(false)} status={chosen} />
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
});
