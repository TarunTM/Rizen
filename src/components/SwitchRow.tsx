import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, radius, size, spacing } from '@/theme';

type SwitchRowProps = {
  label: string;
  text?: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/** A setting that is on or off. You can tap the whole row. */
export function SwitchRow({ label, text, value, onChange }: SwitchRowProps) {
  return (
    <Pressable
      role="switch"
      aria-label={label}
      aria-checked={value}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.text}>
        <AppText variant="rowTitle">{label}</AppText>
        {text ? (
          <AppText variant="caption" color="textSecondary">
            {text}
          </AppText>
        ) : null}
      </View>
      <View style={[styles.track, value && styles.on]}>
        <View style={[styles.thumb, value && styles.thumbOn]} />
      </View>
    </Pressable>
  );
}

const THUMB_SIZE = 22;

const styles = StyleSheet.create({
  row: {
    minHeight: size.inputHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
  track: {
    width: 48,
    padding: 3,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  on: {
    alignItems: 'flex-end',
    backgroundColor: colors.progress,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.textSecondary,
  },
  thumbOn: {
    backgroundColor: colors.onPrimary,
  },
  pressed: {
    opacity: 0.7,
  },
});
