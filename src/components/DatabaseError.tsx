import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';

/** Shown instead of the app if the database can't be opened, so nobody is stuck on the splash. */
export function DatabaseError({ onRetry }: { onRetry: () => void }) {
  return (
    <Screen contentStyle={styles.centered}>
      <AppText variant="title">We couldn't open your workouts</AppText>
      <AppText color="textSecondary">
        Nothing was deleted. Try again. If that doesn't help, restart your phone.
      </AppText>
      <Button label="Try again" onPress={onRetry} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
  },
});
