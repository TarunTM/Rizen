import { StatGrid } from '@/components/StatGrid';
import type { FullWorkout, LoggedExercise } from '@/db/workouts';
import { formatDuration } from '@/lib/date';
import { plural } from '@/lib/format';
import { formatVolume } from '@/lib/units';
import { useUnits } from '@/stores/units';

type WorkoutNumbersProps = { workout: FullWorkout; exercises: LoggedExercise[] };

/** How long, how much and how many records: on the summary and in the history. */
export function WorkoutNumbers({ workout, exercises }: WorkoutNumbersProps) {
  const units = useUnits();
  const { startedAt, endedAt, volume, sets } = workout;
  const records = exercises.filter((item) => item.records.length > 0).length;

  return (
    <StatGrid
      stats={[
        {
          label: 'Duration',
          value: formatDuration((endedAt ?? startedAt).getTime() - startedAt.getTime()),
          color: 'info',
        },
        { label: 'Volume', value: formatVolume(volume, units), color: 'primary' },
        { label: 'Sets', value: plural(sets.length, 'set'), color: 'amber' },
        { label: 'PRs', value: `${records} new`, color: 'flame' },
      ]}
    />
  );
}
