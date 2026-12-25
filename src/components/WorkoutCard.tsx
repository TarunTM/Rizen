import Clock from 'lucide-react-native/icons/clock';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PlansIcon } from '@/components/TabIcons';
import { listNames, plural } from '@/lib/format';
import { estimateMinutes } from '@/lib/session';
import { colors, gradients, radius, spacing } from '@/theme';

type WorkoutCardProps = {
  /** "Today's workout" */
  label: string;
  name: string;
  exercises: { exercise: { name: string }; restSec: number; sets: unknown[] }[];
  /** Below the facts: the progress of your week, or the Start button */
  children?: ReactNode;
};

/** The workout you do next, with how long it takes. */
export function WorkoutCard({ label, name, exercises, children }: WorkoutCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.text}>
        <AppText variant="tag" color="textSecondary" style={styles.label}>
          {label}
        </AppText>
        <AppText variant="display" role="heading" numberOfLines={2}>
          {name}
        </AppText>
        <AppText color="textSecondary" numberOfLines={2}>
          {exercises.length > 0
            ? listNames(exercises.map(({ exercise }) => exercise.name))
            : 'No exercises yet. Add them as you go.'}
        </AppText>
      </View>

      {exercises.length > 0 ? (
        <View style={styles.facts}>
          <View style={styles.fact}>
            <Clock size={ICON_SIZE} color={colors.textSecondary} />
            <AppText variant="captionStrong">{estimateMinutes(exercises)} min</AppText>
          </View>
          <View style={styles.line} />
          <View style={styles.fact}>
            <PlansIcon size={ICON_SIZE} color={colors.textSecondary} />
            <AppText variant="captionStrong">{plural(exercises.length, 'Exercise')}</AppText>
          </View>
        </View>
      ) : null}

      {children}
    </View>
  );
}

const ICON_SIZE = 16;

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    paddingVertical: 18,
    paddingHorizontal: spacing.md,
    borderRadius: radius.card,
    backgroundImage: gradients.workout,
  },
  text: {
    gap: 6,
  },
  label: {
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 14,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  line: {
    width: 1,
    height: 14,
    backgroundColor: colors.border,
  },
});
