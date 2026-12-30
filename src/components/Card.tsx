import { StyleSheet, View, type ViewProps } from 'react-native';

import { glass, spacing } from '@/theme';

/** A glass card. What you can tap as a whole is a Pressable with the same `glass.card` style. */
export function Card({ style, ...rest }: ViewProps) {
  return <View style={[styles.card, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    ...glass.card,
    gap: spacing.sm,
    padding: spacing.md,
  },
});
