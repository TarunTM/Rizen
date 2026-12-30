import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, glass, radius, size, spacing } from '@/theme';

type AddTileProps = { label: string; onPress: () => void };

/** An empty place among your own things: tap it to make a new one. */
export function AddTile({ label, onPress }: AddTileProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <View style={styles.circle}>
        <Plus size={size.iconMedium} color={colors.text} />
      </View>
      <AppText variant="bodyStrong" style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    minHeight: 124,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    // Not on the sides: it would make the tile wider than the card next to it.
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    borderWidth: size.outline,
    borderStyle: 'dashed',
    borderColor: colors.outline,
  },
  circle: {
    ...glass.round,
    width: size.roundButton,
    height: size.roundButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    paddingHorizontal: spacing.sm,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
