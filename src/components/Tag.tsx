import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, type ColorToken } from '@/theme';

type TagProps = {
  label: string;
  /** Grey for facts, with a dot for the plan you are following, white for a new record */
  variant?: 'info' | 'active' | 'record';
};

/** Small label on a card. It can't be tapped. */
export function Tag({ label, variant = 'info' }: TagProps) {
  return (
    // The outer row keeps the tag as wide as its text, also inside a card that stretches things.
    <View style={styles.row}>
      <View style={[styles.tag, styles[variant]]}>
        {variant === 'active' ? <View style={styles.dot} /> : null}
        <AppText variant="tag" color={TEXT_COLORS[variant]}>
          {label}
        </AppText>
      </View>
    </View>
  );
}

const TEXT_COLORS = {
  info: 'textSecondary',
  active: 'textSecondary',
  record: 'text',
} as const satisfies Record<string, ColorToken>;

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
    backgroundColor: colors.progressFill,
  },
  active: {
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    backgroundColor: colors.progressFill,
  },
  record: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: colors.progressFill,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.progress,
  },
});
