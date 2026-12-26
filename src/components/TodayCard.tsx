import Play from 'lucide-react-native/icons/play';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { LinkButton } from '@/components/LinkButton';
import { WorkoutCard } from '@/components/WorkoutCard';
import type { Today } from '@/db/today';
import { formatComingDay, weekdayOf } from '@/lib/date';
import { estimateMinutes, type Session } from '@/lib/session';
import { WEEKDAYS } from '@/lib/week';
import { xpToEarn } from '@/lib/xp';
import { spacing } from '@/theme';

type TodayCardProps = {
  today: Today;
  /** The workout in progress */
  session: Session | null;
  /** Starts the next workout, or goes back to the one in progress. */
  onStart: (options?: { short?: boolean }) => void;
  onStartEmpty: () => void;
  onChoosePlan: () => void;
};

/** What do I do today? One answer, with one main button. */
export function TodayCard({
  today: { today, todo, next, exercises, nextWorkoutDay, streak },
  session,
  onStart,
  onStartEmpty,
  onChoosePlan,
}: TodayCardProps) {
  if (session) {
    const { name, planDayId, isComeback, exercises: started } = session;
    return (
      <WorkoutCard
        label="In progress"
        title={name}
        exercises={started}
        xp={xpToEarn({ planned: planDayId !== null, comeback: isComeback })}
      >
        <Button label="Resume Workout" icon={Play} solidIcon compact flat onPress={onStart} />
      </WorkoutCard>
    );
  }

  const comingUp =
    next && nextWorkoutDay
      ? `Next: ${next.day.name} ${formatComingDay(nextWorkoutDay, today)}.`
      : null;

  if (todo === 'done') {
    return (
      <WorkoutCard
        label="Done for today"
        title="Nice work"
        text={comingUp ?? 'Pick a plan, and your next workout waits here.'}
      >
        {next ? null : <Button label="Pick a plan" compact flat onPress={onChoosePlan} />}
      </WorkoutCard>
    );
  }

  if (!next) {
    return (
      <WorkoutCard
        label="Today"
        title="Ready when you are"
        text="Pick a plan, and your next workout waits here. Or start and add exercises as you go."
      >
        <View style={styles.buttons}>
          <Button label="Pick a plan" compact flat onPress={onChoosePlan} />
          <LinkButton label="Start an empty workout" onPress={onStartEmpty} />
        </View>
      </WorkoutCard>
    );
  }

  if (todo === 'rest') {
    const counts = streak.current > 0 ? 'Rest counts for your streak too.' : 'Time to recover.';
    return (
      <WorkoutCard label="Today" title="Rest day" text={`${counts} ${comingUp ?? ''}`}>
        <Button label="Train anyway" variant="secondary" compact onPress={onStart} />
      </WorkoutCard>
    );
  }

  /** "Do it today and Wednesday still counts." Only while there is a streak to keep. */
  const missed = streak.open?.catchUp === today ? streak.open.missed : null;
  const catchUp = missed
    ? `Do it today and ${WEEKDAYS[weekdayOf(missed)]} still counts for your streak.`
    : '';

  if (todo === 'comeback') {
    const minutes = estimateMinutes(exercises);
    const offer =
      minutes > 0
        ? `Here’s a ${minutes}-min version of ${next.day.name}.`
        : `${next.day.name} has no exercises yet. Add them as you go.`;
    return (
      <WorkoutCard
        label="Comeback"
        title="Welcome back"
        text={`${offer} ${catchUp}`}
        exercises={exercises}
        xp={xpToEarn({ planned: true, comeback: true })}
      >
        <View style={styles.buttons}>
          <Button
            label="Start Comeback"
            icon={Play}
            solidIcon
            compact
            flat
            onPress={() => onStart({ short: true })}
          />
          <LinkButton label="Do the full workout" onPress={onStart} />
        </View>
      </WorkoutCard>
    );
  }

  return (
    <WorkoutCard
      label={missed ? 'Catch-up day' : "Today's workout"}
      title={next.day.name}
      text={catchUp || undefined}
      exercises={exercises}
      xp={xpToEarn({ planned: true, comeback: false })}
    >
      <Button label="Start Workout" icon={Play} solidIcon compact flat onPress={onStart} />
    </WorkoutCard>
  );
}

const styles = StyleSheet.create({
  buttons: {
    gap: spacing.xs,
  },
});
