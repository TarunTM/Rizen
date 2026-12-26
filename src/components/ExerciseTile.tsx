import { Image, StyleSheet, View } from 'react-native';

import { PlansIcon } from '@/components/TabIcons';
import { DRAWINGS } from '@/db/library/drawings';
import type { Exercise } from '@/db/schema';
import { muscleGroupOf, type MuscleGroup } from '@/lib/muscles';
import { colors, gradients, radius, size, type GradientToken } from '@/theme';

const GROUP_GRADIENTS: Record<MuscleGroup, GradientToken> = {
  chest: 'tileTeal',
  back: 'tilePurple',
  legs: 'tileOrange',
  arms: 'tilePink',
  shoulders: 'tileBlue',
  core: 'tileYellow',
};

type ExerciseTileProps = {
  exercise: Pick<Exercise, 'image' | 'muscle'>;
  small?: boolean;
};

/** The exercise's drawing on the colour of its muscle group. A dumbbell if there is no drawing. */
export function ExerciseTile({ exercise, small = false }: ExerciseTileProps) {
  const drawing = exercise.image ? DRAWINGS[exercise.image] : undefined;
  const gradient = gradients[GROUP_GRADIENTS[muscleGroupOf(exercise.muscle)]];

  return (
    // Hidden from screen readers: the name is always written next to it.
    <View
      aria-hidden
      style={[styles.tile, small && styles.small, { backgroundImage: gradient }]}
    >
      {drawing ? (
        <Image source={drawing.tile} resizeMode="contain" style={styles.drawing} />
      ) : (
        <PlansIcon color={colors.text} size={small ? size.iconSmall : size.icon} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: size.tile,
    height: size.tile,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.tile,
    overflow: 'hidden',
  },
  small: {
    width: size.tileSmall,
    height: size.tileSmall,
    borderRadius: radius.field,
  },
  drawing: {
    width: '100%',
    height: '100%',
  },
});
