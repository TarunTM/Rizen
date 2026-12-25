import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, screenPadding, spacing } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  /** Extra styles for the content, for example to centre it. */
  contentStyle?: StyleProp<ViewStyle>;
};

/** Page frame: dark background, standard padding, clear of the status bar. Scrolls when needed. */
export function Screen({ children, contentStyle }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.md },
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
    paddingHorizontal: screenPadding,
    paddingBottom: spacing.xl,
  },
});
