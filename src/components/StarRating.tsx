import Star from 'lucide-react-native/icons/star';
import { StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { colors, size } from '@/theme';

const STARS = [1, 2, 3, 4, 5];

type StarRatingProps = {
  value: number | null;
  /** Null if you tap the same star again: then there is no rating. */
  onChange: (value: number | null) => void;
};

export function StarRating({ value, onChange }: StarRatingProps) {
  return (
    <View role="radiogroup" aria-label="How did it feel?" style={styles.row}>
      {STARS.map((star) => {
        const on = value !== null && star <= value;
        const color = on ? colors.amber : colors.textTertiary;
        return (
          <Pressable
            key={star}
            role="radio"
            aria-label={`${star} of 5`}
            aria-checked={star === value}
            onPress={() => onChange(star === value ? null : star)}
            style={({ pressed }) => [styles.star, pressed && styles.pressed]}
          >
            <Star size={STAR_SIZE} color={color} fill={on ? color : 'none'} />
          </Pressable>
        );
      })}
    </View>
  );
}

const STAR_SIZE = 28;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  star: {
    minWidth: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
