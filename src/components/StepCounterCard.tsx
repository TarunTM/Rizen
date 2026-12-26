import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import {
  connectSteps,
  getHealthConnect,
  openHealthConnect,
  useStepCounter,
} from '@/health/stepCounter';
import { spacing } from '@/theme';

/** Offers to count your steps for you. Shows nothing if that is on, or can't be done here. */
export function StepCounterCard() {
  const { status, declined } = useStepCounter();
  if (status !== 'can connect' && status !== 'needs app') return null;

  const text =
    status === 'needs app'
      ? 'Your phone keeps steps in Health Connect, a free app from Google. Get it, then come back here.'
      : declined
        ? 'Changed your mind? Allow Steps for Rizen in Health Connect.'
        : 'Your phone counts, Rizen only reads the number. It stays on this phone.';

  return (
    <Card outlined style={styles.card}>
      <View style={styles.text}>
        <AppText variant="cardTitle">Stop typing your steps</AppText>
        <AppText color="textSecondary">{text}</AppText>
      </View>
      {status === 'needs app' ? (
        <Button label="Get Health Connect" compact flat onPress={getHealthConnect} />
      ) : declined ? (
        <Button label="Open Health Connect" compact flat onPress={openHealthConnect} />
      ) : (
        <Button label="Count my steps" compact flat onPress={connectSteps} />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.sm,
    gap: spacing.md,
  },
  text: {
    gap: spacing.xs,
  },
});
