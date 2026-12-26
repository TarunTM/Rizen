import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { colors } from '@/theme';

/** Somebody nudged you today, and you haven't trained yet. */
export function NudgeCard({ from }: { from: string }) {
  return (
    <Card style={styles.card}>
      <AppText variant="cardTitle">{from} is thinking of you</AppText>
      <AppText color="textSecondary">Let’s get back in. Even a short workout counts.</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.progressFaint,
  },
});
