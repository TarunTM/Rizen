import { Image, StyleSheet, View } from 'react-native';

import { PlansIcon } from '@/components/TabIcons';
import { DRAWINGS } from '@/db/library/drawings';
import type { Exercise } from '@/db/schema';
import { colors, gradients, radius, size } from '@/theme';

type ExerciseTileProps = {
  exercise: Pick<Exercise, 'image'>;
  small?: boolean;
};

/** The drawing of an exercise. A dumbbell if there is none. */
export function ExerciseTile({ exercise, small = false }: ExerciseTileProps) {
  const drawing = exercise.image ? DRAWINGS[exercise.image] : undefined;

  return (
    // Hidden from screen readers: the name is always written next to it.
    <View aria-hidden style={[styles.tile, small && styles.small]}>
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
    borderRadius: radius.picture,
    backgroundImage: gradients.tile,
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
