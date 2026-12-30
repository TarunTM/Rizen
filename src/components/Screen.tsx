import { use, type ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NavigationHeight } from '@/components/NavigationHeight';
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
  // On a tab, our navigation floats above the end of the page. Elsewhere it is only the phone's own.
  const below = use(NavigationHeight) ?? insets.bottom;

  return (
    <ScrollView
      style={styles.scroll}
      keyboardShouldPersistTaps="handled"
      refreshControl={pullToRefresh(onRefresh, refreshing, insets.top)}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + spacing.md,
          paddingBottom: spacing.xl + below,
        },
        contentStyle,
      ]}
    >
      {children}
    </ScrollView>
  );
}

/** For the `refreshControl` of a ScrollView. `offset` keeps the circle below the camera. */
export function pullToRefresh(onRefresh: (() => void) | undefined, refreshing: boolean, offset = 0) {
  return onRefresh ? (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      progressViewOffset={offset}
      colors={[colors.text]}
      progressBackgroundColor={colors.surface2}
      tintColor={colors.text}
    />
  ) : undefined;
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
