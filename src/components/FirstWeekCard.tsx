import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { PlanPicture } from '@/components/PlanPicture';
import { weekdayOf, type Day } from '@/lib/date';
import { capitalize, plural } from '@/lib/format';
import { muscleGroupOf } from '@/lib/muscles';
import type { DraftExercise, PlanDraft } from '@/lib/planDraft';
import { estimateMinutes } from '@/lib/session';
import { WEEKDAYS } from '@/lib/week';
import { firstDays } from '@/lib/welcome';
import { radius, spacing } from '@/theme';

type FirstWeekCardProps = {
  /** The starter plan it comes from, for its picture and its name */
  starter: { id: string; name: string };
  plan: PlanDraft;
  today: Day;
};

/** A plan as what it means for you: which workout on which day, starting today */
export function FirstWeekCard({ starter, plan, today }: FirstWeekCardProps) {
  const minutes = plan.days.map(({ exercises }) => estimateMinutes(exercises));
  const average = Math.round(minutes.reduce((sum, one) => sum + one, 0) / minutes.length / 5) * 5;
  // A full week has to fit on the page too.
  const withMuscles = plan.days.length <= 4;

  return (
    <Card outlined style={styles.card}>
      <View style={styles.plan}>
        <PlanPicture planId={starter.id} style={styles.picture} />
        <View style={styles.name}>
          <AppText variant="title">{starter.name}</AppText>
          <AppText color="textSecondary">
            {plural(plan.days.length, 'day')} a week, about {average} min each
          </AppText>
        </View>
      </View>

      <View style={styles.days}>
        {firstDays(plan, today).map((day, index) => {
          const { name, exercises } = plan.days[index]!;
          return (
            <View key={day} style={styles.day}>
              <AppText
                variant="captionStrong"
                color={day === today ? 'text' : 'textSecondary'}
                style={styles.weekday}
              >
                {day === today ? 'Today' : WEEKDAYS[weekdayOf(day)]!.slice(0, 3)}
              </AppText>
              <View style={styles.workout}>
                <AppText variant="bodyStrong">{name}</AppText>
                {withMuscles ? (
                  <AppText variant="caption" color="textSecondary">
                    {listMuscles(exercises)}
                  </AppText>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

/** "Legs, chest, back" */
const listMuscles = (exercises: DraftExercise[]) =>
  capitalize(
    [...new Set(exercises.map(({ exercise }) => muscleGroupOf(exercise.muscle)))].join(', '),
  );

const PICTURE_SIZE = 56;

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  picture: {
    width: PICTURE_SIZE,
    height: PICTURE_SIZE,
    borderRadius: radius.option,
  },
  name: {
    flex: 1,
    gap: 2,
  },
  days: {
    gap: spacing.ms,
  },
  day: {
    flexDirection: 'row',
    gap: spacing.ms,
  },
  weekday: {
    // As wide as the picture above, so the names line up.
    width: PICTURE_SIZE,
    lineHeight: 17,
  },
  workout: {
    flex: 1,
    gap: 2,
  },
});
