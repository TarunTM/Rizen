import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { plural } from '@/lib/format';
import { colors, radius, size, spacing } from '@/theme';

type DayTabsProps = {
  /** How many exercises each day has */
  counts: number[];
  selected: number;
  onSelect: (index: number) => void;
};

/** One tab for each day of the plan. A dot shows which days have exercises. */
export function DayTabs({ counts, selected, onSelect }: DayTabsProps) {
  return (
    <View role="tablist" style={styles.track}>
      {counts.map((count, index) => {
        const active = index === selected;
        return (
          <Pressable
            key={index}
            role="tab"
            aria-label={`Day ${index + 1}, ${plural(count, 'exercise')}`}
            aria-selected={active}
            onPress={() => onSelect(index)}
            style={({ pressed }) => [styles.tab, active && styles.active, pressed && styles.pressed]}
          >
            <AppText
              variant="chip"
              color={active ? 'onPrimary' : 'textSecondary'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
            >
              Day {index + 1}
            </AppText>
            <View
              style={[
                styles.dot,
                count > 0 && { backgroundColor: active ? colors.onPrimary : colors.primary },
              ]}
            />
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
    backgroundColor: colors.surface2,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    // The track shows as a thin line around the active tab.
    borderWidth: 3,
    borderColor: colors.surface2,
  },
  active: {
    backgroundColor: colors.primary,
  },
  dot: {
    // Doesn't take part in the layout, so the text stays centred with and without it.
    position: 'absolute',
    bottom: spacing.xs,
    width: 5,
    height: 5,
    borderRadius: radius.full,
  },
  pressed: {
    opacity: 0.8,
  },
});
