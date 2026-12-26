import { sql } from 'drizzle-orm';
import { useRouter } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Check from 'lucide-react-native/icons/check';
import PenLine from 'lucide-react-native/icons/pen-line';
import Plus from 'lucide-react-native/icons/plus';
import Search from 'lucide-react-native/icons/search';
import Target from 'lucide-react-native/icons/target';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgePicture } from '@/components/BadgePicture';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { ChoiceTile } from '@/components/ChoiceTile';
import { IconButton } from '@/components/IconButton';
import { LevelCard } from '@/components/LevelCard';
import { LifetimeStats } from '@/components/LifetimeStats';
import { PillButton } from '@/components/PillButton';
import { ProgressRing } from '@/components/ProgressRing';
import { Screen } from '@/components/Screen';
import { SettingsRow } from '@/components/SettingsRow';
import { Sheet, SheetRow } from '@/components/Sheet';
import { PlayIcon } from '@/components/SolidIcons';
import { StepProgress } from '@/components/StepProgress';
import { Tag } from '@/components/Tag';
import { TextField } from '@/components/TextField';
import { XPBar } from '@/components/XPBar';
import { db } from '@/db/client';
import { BADGES } from '@/lib/badges';
import { RANKS } from '@/lib/ranks';
import { spacing, typography, type TextVariant } from '@/theme';

const MUSCLES = ['All', 'Chest', 'Back', 'Legs', 'Arms', 'Shoulders', 'Core'];
const GOALS = ['Strength', 'Hypertrophy'];
const TEXT_VARIANTS = Object.keys(typography) as TextVariant[];
const WEEKLY_GOAL = 5;
const LIFETIME = {
  workouts: 57,
  comebacks: 2,
  durationMs: 41 * 3_600_000,
  volume: 182_400,
  sets: 912,
  records: 64,
};
const COUNT_TABLES = sql`
  SELECT count(*) AS total FROM sqlite_master
  WHERE type = 'table' AND name NOT IN ('sqlite_sequence', '__drizzle_migrations')
`;

/** The basic components on one page, to check on a real phone. Development builds only. */
export default function GalleryScreen() {
  const router = useRouter();
  const [workouts, setWorkouts] = useState(3);
  const [muscle, setMuscle] = useState('All');
  const [goal, setGoal] = useState('Hypertrophy');
  const [name, setName] = useState('');
  const [added, setAdded] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [tables] = useState(() => db.get<{ total: number }>(COUNT_TABLES).total);

  const goalReached = workouts >= WEEKLY_GOAL;

  return (
    <Screen contentStyle={styles.page}>
      <AppText variant="display">Components</AppText>

      <Section title="Main buttons">
        <Button
          label={goalReached ? 'Start again' : 'Add a workout'}
          iconAfter={ArrowRight}
          count={workouts}
          onPress={() => setWorkouts(goalReached ? 0 : workouts + 1)}
        />
        <Button label="Open a sheet" variant="secondary" onPress={() => setSheetOpen(true)} />
        <Button label="Delete plan" variant="danger" onPress={() => {}} />
        <Button label="Disabled" disabled onPress={() => {}} />
      </Section>

      <Section title="Small buttons and tags">
        <View style={styles.row}>
          <PillButton label="Start" icon={PlayIcon} onPress={() => {}} />
          <PillButton
            size="small"
            label={added ? 'Added' : 'Add'}
            icon={added ? Check : Plus}
            variant={added ? 'filled' : 'outline'}
            onPress={() => setAdded(!added)}
          />
          <IconButton icon={Search} label="Search" onPress={() => {}} />
          <Tag label="ACTIVE" variant="active" />
          <Tag label="Strength" />
        </View>
      </Section>

      <Section title="Forms">
        <StepProgress step={1} total={3} name="Basics" />
        <TextField
          label="Plan name"
          icon={PenLine}
          placeholder="e.g. My Push Pull Legs"
          value={name}
          onChangeText={setName}
          onClear={() => setName('')}
        />
        <View style={styles.row}>
          {GOALS.map((option) => (
            <ChoiceTile
              key={option}
              label={option}
              icon={Check}
              selected={option === goal}
              onPress={() => setGoal(option)}
            />
          ))}
        </View>
        <View style={styles.chips}>
          {MUSCLES.map((option) => (
            <Chip
              key={option}
              label={option}
              selected={option === muscle}
              onPress={() => setMuscle(option)}
            />
          ))}
        </View>
      </Section>

      <Section title="Card, progress ring, XP bar">
        <Card style={styles.goalCard}>
          <ProgressRing value={workouts} max={WEEKLY_GOAL} label="Weekly goal" />
          <View style={styles.goalText}>
            <AppText variant="cardTitle">
              {workouts} of {WEEKLY_GOAL} workouts
            </AppText>
            <AppText color="textSecondary">Tap the lime button to fill the ring.</AppText>
          </View>
        </Card>
        <Card outlined>
          <XPBar xp={3250} target={4500} />
        </Card>
      </Section>

      <Section title="Level and lifetime numbers">
        <LevelCard lifetimeXp={3250} rank={RANKS[1]} onPress={() => {}} />
        <LevelCard lifetimeXp={0} rank={null} onPress={() => {}} />
        <LifetimeStats lifetime={LIFETIME} bestStreak={33} rank={RANKS[4]} />
      </Section>

      <Section title="Badges: earned, and halfway there">
        <View style={styles.row}>
          {BADGES.map(({ id }) => (
            <BadgePicture key={id} id={id} earned />
          ))}
          {BADGES.map(({ id }) => (
            <BadgePicture key={id} id={id} earned={false} progress={0.5} />
          ))}
        </View>
      </Section>

      <Section title="Settings">
        <SettingsRow
          icon={Target}
          label="Weekly goal"
          value={`${workouts} workouts`}
          onPress={() => setSheetOpen(true)}
        />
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
          <AppText variant="cardTitle">{tables} tables ready</AppText>
          <AppText color="textSecondary">Saved in a file on this device. Works offline.</AppText>
        </Card>
      </Section>

      <Button
        label="Back to Profile"
        variant="secondary"
        onPress={() => router.dismissTo('/profile')}
      />

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Rest between sets"
        text="Tap outside this sheet to close it."
      >
        <SheetRow label="1 min" onPress={() => setSheetOpen(false)} />
        <SheetRow label="2 min" selected onPress={() => setSheetOpen(false)} />
      </Sheet>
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
    gap: spacing.ms,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.ms,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.sm,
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
});
