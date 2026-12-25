import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { colors, radius, size, spacing } from '@/theme';

const BAR_HEIGHT = 68;
/** How far the Record button rises above the bar. */
const RAISE = spacing.md;
const RECORD_SIZE = 56;
const RECORD_DOT_SIZE = 40;

/** Bottom navigation: five tabs with Record raised in the centre. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    // The wrapper reaches up over the screen so the raised part of Record can be tapped too:
    // Android may ignore taps that land outside a view's frame.
    <View style={styles.wrapper}>
      <View style={styles.background} />
      <View role="tablist" style={[styles.row, { marginBottom: insets.bottom }]}>
        {state.routes.map((route, index) => {
          const options = descriptors[route.key]?.options;
          const focused = state.index === index;
          const isRecord = route.name === 'record';
          const color = focused ? 'primary' : 'textSecondary';

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              role="tab"
              aria-label={options?.title}
              aria-selected={focused}
              onPress={onPress}
              style={({ pressed }) => [
                styles.tab,
                isRecord && styles.recordTab,
                pressed && styles.pressed,
              ]}
            >
              {isRecord ? (
                <View style={styles.recordRing}>
                  <View style={styles.recordDot} />
                </View>
              ) : (
                options?.tabBarIcon?.({ focused, color: colors[color], size: size.icon })
              )}
              <AppText variant="caption" color={color} numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {options?.title}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: -RAISE,
    // Taps beside the raised button go through to the screen behind it.
    pointerEvents: 'box-none',
  },
  background: {
    position: 'absolute',
    top: RAISE,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    pointerEvents: 'box-none',
  },
  tab: {
    flex: 1,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  recordTab: {
    height: BAR_HEIGHT + RAISE,
  },
  pressed: {
    opacity: 0.7,
  },
  recordRing: {
    width: RECORD_SIZE,
    height: RECORD_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    boxShadow: `0 6px 16px ${colors.primaryGlow}`,
  },
  recordDot: {
    width: RECORD_DOT_SIZE,
    height: RECORD_DOT_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
