import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { colors, radius, size } from '@/theme';

type SegmentsProps<Id extends string> = {
  options: readonly { id: Id; label: string }[];
  value: Id;
  onChange: (id: Id) => void;
};

/** A few views of the same thing, side by side. The one you see is white. */
export function Segments<Id extends string>({ options, value, onChange }: SegmentsProps<Id>) {
  return (
    <View role="tablist" style={styles.track}>
      {options.map(({ id, label }) => {
        const active = id === value;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={active}
            onPress={() => onChange(id)}
            style={({ pressed }) => [styles.tab, active && styles.active, pressed && styles.pressed]}
          >
            <AppText
              variant="chip"
              color={active ? 'onPrimary' : 'textSecondary'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.3}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    minHeight: size.tapTarget,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    // The track shows as a line around the white one.
    borderWidth: 4,
    borderColor: colors.surface,
  },
  active: {
    backgroundColor: colors.text,
  },
  pressed: {
    opacity: 0.8,
  },
});
