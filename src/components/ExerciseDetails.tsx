import type { ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { DrawingCredit } from '@/components/DrawingCredit';
import { Page } from '@/components/Page';
import { DRAWINGS } from '@/db/library/drawings';
import type { Exercise } from '@/db/schema';
import { capitalize } from '@/lib/format';
import { colors, radius, screenPadding, spacing } from '@/theme';

type ExerciseDetailsProps = {
  exercise: Exercise;
  /** The main button */
  bottom?: ReactNode;
};

/** How to do one exercise. Used by the library and by the plan builder. */
export function ExerciseDetails({ exercise, bottom }: ExerciseDetailsProps) {
  const insets = useSafeAreaInsets();
  const drawing = exercise.image ? DRAWINGS[exercise.image] : undefined;

  return (
    <Page title="Exercise" bottom={bottom}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottom ? spacing.lg : Math.max(insets.bottom, spacing.lg) },
        ]}
      >
        <View style={styles.heading}>
          <AppText variant="display" role="heading">
            {exercise.name}
          </AppText>
          <AppText color="textSecondary">
            {capitalize(exercise.equipment)} · {capitalize(exercise.muscle)}
          </AppText>
        </View>

        {drawing ? (
          <Card outlined>
            <Image
              source={drawing.picture}
              resizeMode="contain"
              aria-label={`Drawing of the ${exercise.name}`}
              style={styles.picture}
            />
          </Card>
        ) : null}

        <View style={styles.section}>
          <AppText variant="label" color="textSecondary">
            How to do it
          </AppText>
          <Card outlined style={styles.cues}>
            {exercise.cues.map((cue, index) => (
              <View key={cue} style={styles.cue}>
                <View style={styles.number}>
                  <AppText variant="captionStrong" color="primary">
                    {index + 1}
                  </AppText>
                </View>
                <AppText style={styles.cueText}>{cue}</AppText>
              </View>
            ))}
          </Card>
        </View>

        {drawing ? <DrawingCredit /> : null}
      </ScrollView>
    </Page>
  );
}

const NUMBER_SIZE = 24;

const styles = StyleSheet.create({
  content: {
    gap: spacing.ml,
    paddingTop: spacing.ms,
    paddingHorizontal: screenPadding.page,
  },
  heading: {
    gap: spacing.xs,
  },
  picture: {
    width: '100%',
    height: 210,
  },
  section: {
    gap: spacing.ms,
  },
  cues: {
    gap: spacing.md,
  },
  cue: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
  number: {
    minWidth: NUMBER_SIZE,
    height: NUMBER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  cueText: {
    flex: 1,
    // Lines the first line of text up with the number.
    paddingTop: 2,
  },
});
