import { sql } from 'drizzle-orm';
import { useRouter } from 'expo-router';
import Play from 'lucide-react-native/icons/play';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ProgressRing } from '@/components/ProgressRing';
import { Screen } from '@/components/Screen';
import { XPBar } from '@/components/XPBar';
import { db } from '@/db/client';
import { spacing, typography, type TextVariant } from '@/theme';

const MUSCLES = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
const TEXT_VARIANTS = Object.keys(typography) as TextVariant[];
const WEEKLY_GOAL = 5;
const COUNT_TABLES = sql`
  SELECT count(*) AS total FROM sqlite_master
  WHERE type = 'table' AND name NOT IN ('sqlite_sequence', '__drizzle_migrations')
`;

/** Every shared component on one page, to check on a real phone. Development builds only. */
export default function GalleryScreen() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState(3);
  const [muscle, setMuscle] = useState('All');
  const [tables] = useState(() => db.get<{ total: number }>(COUNT_TABLES).total);

  const goalReached = workouts >= WEEKLY_GOAL;

  return (
    <Screen contentStyle={styles.page}>
      <AppText variant="title">Components</AppText>

      <Section title="Buttons">
        <Button
          label={goalReached ? 'Start again' : 'Add a workout'}
          icon={Play}
          onPress={() => setWorkouts(goalReached ? 0 : workouts + 1)}
        />
        <Button label="Secondary" variant="secondary" onPress={() => {}} />
        <Button label="Disabled" disabled onPress={() => {}} />
      </Section>

      <Section title="Card, progress ring, XP bar">
        <Card style={styles.goalCard}>
          <ProgressRing value={workouts} max={WEEKLY_GOAL} label="Weekly goal" />
          <View style={styles.goalText}>
            <AppText variant="title">
              {workouts} of {WEEKLY_GOAL} workouts
            </AppText>
            <AppText color="textSecondary">Tap the lime button to fill the ring.</AppText>
          </View>
        </Card>
        <Card>
          <XPBar xp={3250} target={4500} />
        </Card>
      </Section>

      <Section title="Chips">
        <View style={styles.chips}>
          {MUSCLES.map((name) => (
            <Chip
              key={name}
              label={name}
              selected={name === muscle}
              onPress={() => setMuscle(name)}
            />
          ))}
        </View>
      </Section>

      <Section title="Text styles">
        {TEXT_VARIANTS.map((variant) => (
          <AppText key={variant} variant={variant}>
            {variant} 0123456789
          </AppText>
        ))}
      </Section>

      <Section title="Database">
        <Card>
          <AppText variant="title">{tables} tables ready</AppText>
          <AppText color="textSecondary">Saved in a file on this device. Works offline.</AppText>
        </Card>
      </Section>

      <Button
        label="Back to Profile"
        variant="secondary"
        onPress={() => router.dismissTo('/profile')}
      />
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText variant="label" color="textSecondary">
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  goalText: {
    flex: 1,
    gap: spacing.xs,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.sm,
  },
});
