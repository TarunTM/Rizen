import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius, spacing } from '@/theme';

type CardProps = ViewProps & {
  /** Thin line around the card, used on pages such as the plan builder */
  outlined?: boolean;
};

export function Card({ outlined = false, style, ...rest }: CardProps) {
  return <View style={[styles.card, outlined && styles.outlined, style]} {...rest} />;
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.border,
  },
});
