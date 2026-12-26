import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { RecordIcon } from '@/components/TabIcons';
import { colors, size } from '@/theme';

// Measured on the "nav wrap" component in Figma.
const SPACE_ABOVE = 20;
const ICON_TO_LABEL = 6;
/** Below the labels. The phone's own navigation bar sits inside this space. */
const SPACE_BELOW = 33;

type TabBarProps = BottomTabBarProps & {
  recordOpen: boolean;
  onRecord: () => void;
  onCloseRecord: () => void;
};

/**
 * Bottom navigation with five equal buttons. Four open a tab. Record, in the centre, is not a page:
 * its sheet slides over the page you are on.
 */
export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  recordOpen,
  onRecord,
  onCloseRecord,
}: TabBarProps) {
  const insets = useSafeAreaInsets();

  const tabs = state.routes.map((route, index) => {
    const options = descriptors[route.key]?.options;
    const isOpen = state.index === index;
    const focused = isOpen && !recordOpen;

    const onPress = () => {
      onCloseRecord();
      const event = emitter.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isOpen && !event.defaultPrevented) navigateToTab(route.key);
    };

    return (
      <TabButton
        key={route.key}
        label={options?.title ?? route.name}
        focused={focused}
        onPress={onPress}
        icon={(color) => options?.tabBarIcon?.({ focused, color, size: size.icon })}
      />
    );
  });

  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: insets.bottom }]}>
      {tabs.slice(0, 2)}
      <TabButton
        label="Record"
        focused={recordOpen}
        onPress={onRecord}
        icon={(color) => <RecordIcon color={color} size={size.icon} focused={recordOpen} />}
      />
      {tabs.slice(2)}
    </View>
  );
}

type TabButtonProps = {
  label: string;
  focused: boolean;
  onPress: () => void;
  icon: (color: string) => ReactNode;
};

function TabButton({ label, focused, onPress, icon }: TabButtonProps) {
  const insets = useSafeAreaInsets();
  const color = focused ? 'primary' : 'textTertiary';

  return (
    <Pressable
      role="tab"
      aria-label={label}
      aria-selected={focused}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tab,
        { paddingBottom: Math.max(SPACE_BELOW - insets.bottom, 0) },
        pressed && styles.pressed,
      ]}
    >
      {icon(colors[color])}
      <AppText variant="tag" color={color} numberOfLines={1} maxFontSizeMultiplier={1.5}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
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
