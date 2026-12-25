import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius } from '@/theme';

type TagProps = {
  label: string;
  /** Blue for facts, lime with a dot for the plan you are following, amber for a new record */
  variant?: 'info' | 'active' | 'record';
};

/** Small label on a card. It can't be tapped. */
export function Tag({ label, variant = 'info' }: TagProps) {
  return (
    // The outer row keeps the tag as wide as its text, also inside a card that stretches things.
    <View style={styles.row}>
      <View style={[styles.tag, styles[variant]]}>
        {variant === 'active' ? <View style={styles.dot} /> : null}
        <AppText variant="tag" color={variant === 'info' ? 'info' : 'onPrimary'}>
          {label}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
  },
  info: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.infoFaint,
  },
  active: {
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    backgroundColor: colors.primary,
  },
  record: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.amber,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.onPrimary,
  },
});
