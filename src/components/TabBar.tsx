import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { colors, size } from '@/theme';

// Measured on the "nav wrap" component in Figma.
const SPACE_ABOVE = 20;
const ICON_TO_LABEL = 6;
/** Below the labels. The phone's own navigation bar sits inside this space. */
const SPACE_BELOW = 33;

/** Bottom navigation with five equal tabs, so Record is exactly in the centre. */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {state.routes.map((route, index) => {
        const options = descriptors[route.key]?.options;
        const focused = state.index === index;
        const color = focused ? 'primary' : 'navInactive';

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
              { paddingBottom: Math.max(SPACE_BELOW - insets.bottom, 0) },
              pressed && styles.pressed,
            ]}
          >
            {options?.tabBarIcon?.({ focused, color: colors[color], size: size.icon })}
            <AppText variant="tabLabel" color={color} numberOfLines={1} maxFontSizeMultiplier={1.5}>
              {options?.title}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.navBorder,
    backgroundColor: colors.navBar,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: ICON_TO_LABEL,
    paddingTop: SPACE_ABOVE,
  },
  pressed: {
    opacity: 0.7,
  },
});
