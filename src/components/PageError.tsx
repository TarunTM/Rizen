import { useRouter } from 'expo-router';
import { Component, type ReactElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { spacing } from '@/theme';

type PageErrorProps = {
  onRetry: () => void;
  /** To the page before this one, if there is one */
  onBack?: () => void;
};

/** Instead of a page that can't be drawn. What you logged is on the phone already. */
export function PageError({ onRetry, onBack }: PageErrorProps) {
  return (
    <Screen contentStyle={styles.centered}>
      <AppText variant="title" role="heading">
        This page didn’t open
      </AppText>
      <AppText color="textSecondary">
        Everything you logged is saved. Try again. If it keeps happening, close Rizen and open it
        again.
      </AppText>
      <View style={styles.buttons}>
        <Button label="Try again" onPress={onRetry} />
        {onBack ? <Button label="Go back" variant="secondary" onPress={onBack} /> : null}
      </View>
    </Screen>
  );
}

function ErrorWithBack({ onRetry }: { onRetry: () => void }) {
  const router = useRouter();
  return (
    <PageError onRetry={onRetry} onBack={router.canGoBack() ? () => router.back() : undefined} />
  );
}

class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return <ErrorWithBack onRetry={() => this.setState({ failed: false })} />;
  }
}

/**
 * For the `screenLayout` of a navigator: one page that breaks doesn't take the others with it.
 * Without this, the installed app would close.
 */
export const catchPageErrors = ({ children }: { children: ReactElement }) => (
  <PageBoundary>{children}</PageBoundary>
);

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
  },
  buttons: {
    gap: spacing.ms,
    paddingTop: spacing.sm,
  },
});
