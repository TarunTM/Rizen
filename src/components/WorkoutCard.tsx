import Clock from 'lucide-react-native/icons/clock';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BoltIcon, type IconType } from '@/components/SolidIcons';
import { PlansIcon } from '@/components/TabIcons';
import { listNames, plural } from '@/lib/format';
import { estimateMinutes } from '@/lib/session';
import { colors, glass, spacing } from '@/theme';

type WorkoutCardProps = {
  /** "Today's workout" */
  label: string;
  /** Next to the label: a small button */
  action?: ReactNode;
  /** "Push Day" */
  title: string;
  /** Without this, the card names the exercises. */
  text?: string;
  /** Leave them out on a day without a workout. */
  exercises?: { exercise: { name: string }; restSec: number; sets: unknown[] }[];
  /** What you get for finishing it */
  xp?: number;
  /** Below the facts: the progress of your week, or the Start button */
  children?: ReactNode;
};

/** The big card on Home and Record: what you do next, and how long it takes. */
export function WorkoutCard({
  label,
  action,
  title,
  text,
  exercises,
  xp,
  children,
}: WorkoutCardProps) {
  const description = text ?? (exercises && describe(exercises));

  return (
    <View style={styles.card}>
      <View style={styles.text}>
        <View style={styles.top}>
          <AppText variant="caption" color="textTertiary" style={styles.label}>
            {label}
          </AppText>
          {action}
        </View>
        <AppText variant="display" role="heading" numberOfLines={2}>
          {title}
        </AppText>
        {description ? <AppText color="textSecondary">{description}</AppText> : null}
      </View>

      {exercises && exercises.length > 0 ? (
        <View style={styles.facts}>
          <Fact icon={Clock} text={`${estimateMinutes(exercises)} min`} />
          <Fact icon={PlansIcon} text={plural(exercises.length, 'exercise')} />
          {xp ? <Fact icon={BoltIcon} text={`+${xp} XP`} /> : null}
        </View>
      ) : null}

      {children}
    </View>
  );
}

function Fact({ icon: Icon, text }: { icon: IconType; text: string }) {
  return (
    <View style={styles.fact}>
      <Icon size={ICON_SIZE} color={colors.textTertiary} />
      <AppText variant="captionStrong" color="textSecondary">
        {text}
      </AppText>
    </View>
  );
}

const describe = (exercises: { exercise: { name: string } }[]) =>
  exercises.length > 0
    ? listNames(exercises.map(({ exercise }) => exercise.name))
    : 'No exercises yet. Add them as you go.';

const ICON_SIZE = 16;

const styles = StyleSheet.create({
  card: {
    ...glass.card,
    gap: spacing.md,
    padding: spacing.md,
    paddingTop: spacing.ml,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  label: {
    flex: 1,
  },
  text: {
    gap: 6,
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.ml,
    rowGap: spacing.sm,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
