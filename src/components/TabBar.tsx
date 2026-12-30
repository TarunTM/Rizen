import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';

import { FloatingGlass, type GlassTarget } from '@/components/FloatingGlass';
import { Pressable } from '@/components/Pressable';
import { RecordIcon } from '@/components/TabIcons';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { colors, floatingGlass, gradients, radius, screenPadding, size, spacing } from '@/theme';

// Measured on the "Glass nav with picture" component in Figma.
const BAR_HEIGHT = 64;
const BAR_PADDING = 5;
const TAB_HEIGHT = BAR_HEIGHT - 2 * BAR_PADDING;
const RECORD_ICON = 28;
/** The light is an oval. Its middle lies a little below the bar, so you see the upper half. */
const LIGHT_HEIGHT = 120;
const LIGHT_TOP = 14;
/** As a part of the bar */
const LIGHT_WIDTH = 0.98;
const RECORD_LIGHT_WIDTH = 140;
const MOVES_MS = 260;

type TabBarProps = BottomTabBarProps & {
  recordOpen: boolean;
  onRecord: () => void;
  onCloseRecord: () => void;
  /** The page behind the glass */
  target: GlassTarget;
};

/**
 * The navigation: a glass bar with your four pages, and Record as a round button beside it. Neon
 * light shines from below the open one and moves along when you go somewhere else.
 *
 * Record is not a page: its sheet slides over the page you are on.
 */
export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  recordOpen,
  onRecord,
  onCloseRecord,
  target,
}: TabBarProps) {
  const { width } = useWindowDimensions();
  const barWidth = width - 2 * screenPadding.tab - spacing.sm - BAR_HEIGHT;
  const tabWidth = (barWidth - 2 * BAR_PADDING) / state.routes.length;

  /** Which tab the light is under */
  const place = useMoving(state.index);
  /** 1 while the light is under Record */
  const atRecord = useMoving(recordOpen ? 1 : 0);
  const moves = {
    opacity: atRecord.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [
      { translateX: place.interpolate({ inputRange: [0, 1], outputRange: [0, tabWidth] }) },
    ],
  };

  return (
    <View role="tablist" style={styles.row}>
      <View style={styles.bar}>
        <FloatingGlass
          target={target}
          light={
            <>
              <Light
                width={barWidth * LIGHT_WIDTH}
                center={BAR_PADDING + tabWidth / 2}
                style={moves}
              />
              <Animated.View style={[styles.open, { width: tabWidth }, moves]} />
            </>
          }
        >
          <View style={styles.tabs}>
            {state.routes.map((route, index) => {
              const options = descriptors[route.key]?.options;
              const isOpen = state.index === index;
              const focused = isOpen && !recordOpen;

              return (
                <TabButton
                  key={route.key}
                  label={options?.title ?? route.name}
                  focused={focused}
                  onPress={() => {
                    onCloseRecord();
                    const event = emitter.emit({
                      type: 'tabPress',
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!isOpen && !event.defaultPrevented) navigateToTab(route.key);
                  }}
                >
                  {options?.tabBarIcon?.({ focused, color: colors.text, size: size.icon })}
                </TabButton>
              );
            })}
          </View>
        </FloatingGlass>
      </View>

      <FloatingGlass
        target={target}
        light={
          <Light
            width={RECORD_LIGHT_WIDTH}
            center={BAR_HEIGHT / 2}
            style={{ opacity: atRecord }}
          />
        }
      >
        <View style={styles.record}>
          <TabButton label="Record" focused={recordOpen} onPress={onRecord}>
            <RecordIcon color={colors.text} size={RECORD_ICON} />
          </TabButton>
        </View>
      </FloatingGlass>
    </View>
  );
}

/** Follows a number, softly. At once for people who switched movement off on their phone. */
function useMoving(value: number) {
  const still = useReducedMotion();
  const [moving] = useState(() => new Animated.Value(value));

  useEffect(() => {
    const move = Animated.timing(moving, {
      toValue: value,
      duration: still ? 0 : MOVES_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    move.start();
    return () => move.stop();
  }, [moving, still, value]);

  return moving;
}

type LightProps = {
  width: number;
  /** From the left edge of the glass */
  center: number;
  style: Parameters<typeof Animated.View>[0]['style'];
};

function Light({ width, center, style }: LightProps) {
  return <Animated.View style={[styles.light, { width, left: center - width / 2 }, style]} />;
}

type TabButtonProps = {
  /** Screen readers say it. There is only an icon. */
  label: string;
  focused: boolean;
  onPress: () => void;
  children: ReactNode;
};

function TabButton({ label, focused, onPress, children }: TabButtonProps) {
  return (
    <Pressable
      role="tab"
      aria-label={label}
      aria-selected={focused}
      onPress={onPress}
      style={({ pressed }) => [styles.tab, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: screenPadding.tab,
  },
  bar: {
    flex: 1,
  },
  tabs: {
    height: BAR_HEIGHT,
    flexDirection: 'row',
    paddingHorizontal: BAR_PADDING,
  },
  record: {
    width: BAR_HEIGHT,
    height: BAR_HEIGHT,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  light: {
    position: 'absolute',
    top: LIGHT_TOP,
    height: LIGHT_HEIGHT,
    backgroundImage: gradients.neonLight,
  },
  open: {
    position: 'absolute',
    top: BAR_PADDING,
    left: BAR_PADDING,
    height: TAB_HEIGHT,
    borderRadius: radius.full,
    backgroundColor: floatingGlass.open,
  },
  pressed: {
    opacity: 0.7,
  },
});
