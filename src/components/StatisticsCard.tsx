import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { allowStatistics, canCount, useStatistics } from '@/cloud/statistics';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { spacing } from '@/theme';

/** What we ask for. The privacy policy says the same, and more of it. */
export const STATISTICS_TEXT =
  'This shows us if the app gets people back to the gym. We only get the days you open it and the workouts you finish, from the day you signed up. Not your name, your weights or what you trained.';

/** May we have usage statistics? Asked after a workout, until you answer. */
export function StatisticsCard() {
  const allowed = useStatistics((statistics) => statistics.allowed);
  const [asked] = useState(canCount && allowed === null);
  if (!asked) return null;

  if (allowed !== null) {
    return (
      <Card outlined>
        <AppText color="textSecondary" role="status">
          {allowed
            ? 'Thank you! You can stop this in Settings.'
            : 'All right. You can change this in Settings.'}
        </AppText>
      </Card>
    );
  }
  return (
    <Card outlined>
      <AppText variant="cardTitle" role="heading">
        May we see how often you use Rizen?
      </AppText>
      <AppText color="textSecondary">{STATISTICS_TEXT}</AppText>
      {/* Both look the same: we don't push you to say yes. */}
      <View style={styles.answers}>
        <View style={styles.answer}>
          <Button
            label="No thanks"
            variant="secondary"
            compact
            onPress={() => allowStatistics(false)}
          />
        </View>
        <View style={styles.answer}>
          <Button
            label="Yes, that’s fine"
            variant="secondary"
            compact
            onPress={() => allowStatistics(true)}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  answers: {
    // Below each other when they don't fit: on a small phone, or with large text
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.ms,
    paddingTop: spacing.sm,
  },
  answer: {
    flexGrow: 1,
  },
});
