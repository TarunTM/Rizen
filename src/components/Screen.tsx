import { BottomTabBarHeightContext } from 'expo-router/js-tabs';
import { use, type ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, screenPadding, spacing } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** Extra styles for the content, for example to centre it. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Pull the page down to load it again. */
  onRefresh?: () => void;
  refreshing?: boolean;
};

/**
 * Page frame: dark background and standard padding. Scrolls when needed.
 * Keeps content clear of the camera cut-out and of the phone's own navigation bar.
 */
export function Screen({
  children,
  contentStyle,
  onRefresh,
  refreshing = false,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  // Our tab bar already leaves room for the phone's navigation bar. Pages without tabs add it here.
  const insideTabs = use(BottomTabBarHeightContext) !== undefined;

  return (
    <ScrollView
      style={styles.scroll}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={insets.top}
            colors={[colors.onPrimary]}
            progressBackgroundColor={colors.primary}
            tintColor={colors.primary}
          />
        ) : undefined
      }
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + spacing.md,
          paddingBottom: spacing.xl + (insideTabs ? 0 : insets.bottom),
        },
        contentStyle,
      ]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingHorizontal: screenPadding.tab,
  },
});
