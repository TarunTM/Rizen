import { useEffect, useState, type ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PageHeader } from '@/components/PageHeader';
import { colors, screenPadding, spacing } from '@/theme';

type PageProps = {
  title: string;
  /** A big title next to a plain back arrow, as on Settings */
  large?: boolean;
  /** In front of the title, with a line below it: as at the top of a chat */
  picture?: ReactNode;
  subtitle?: string;
  /** A round button at the top right */
  action?: ReactNode;
  /** Stays in place under the title while the content scrolls */
  top?: ReactNode;
  /** The main button. It stays at the bottom, where a thumb can reach it. */
  bottom?: ReactNode;
  /** A ScrollView or a list, so each page decides how it scrolls */
  children: ReactNode;
};

/** A page opened from a tab: header with a back button, scrolling content, main button. */
export function Page({ top, bottom, children, ...header }: PageProps) {
  const insets = useSafeAreaInsets();
  const keyboardOpen = useKeyboardOpen();

  return (
    // The keyboard covers the page on Android. This keeps the field you type in above it.
    <KeyboardAvoidingView behavior="padding" style={[styles.page, { paddingTop: insets.top }]}>
      <View style={[styles.top, header.large && styles.topLarge]}>
        <PageHeader {...header} />
        {top}
      </View>
      <View style={styles.content}>{children}</View>
      {bottom && !keyboardOpen ? (
        <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, spacing.ml) }]}>
          {bottom}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

/** While someone types, the main button would only take room away from the list above it. */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return open;
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  top: {
    paddingHorizontal: screenPadding.page,
  },
  topLarge: {
    paddingHorizontal: screenPadding.tab,
  },
  content: {
    flex: 1,
  },
  bottom: {
    paddingTop: spacing.md,
    paddingHorizontal: screenPadding.page,
    borderTopWidth: 1,
    borderTopColor: colors.borderFaint,
    backgroundColor: colors.bg,
  },
});
