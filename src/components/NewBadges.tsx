import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BadgePicture } from '@/components/BadgePicture';
import { Card } from '@/components/Card';
import type { Badge } from '@/lib/badges';
import { spacing } from '@/theme';

/** On the summary, only if you earned one. */
export function NewBadges({ badges }: { badges: Badge[] }) {
  return (
    <Card outlined style={styles.card}>
      {badges.map(({ id, name, text }) => (
        <View key={id} accessible style={styles.badge}>
          <BadgePicture id={id} earned size={72} />
          <View style={styles.text}>
            <AppText variant="label" color="textSecondary">
              New badge
            </AppText>
            <AppText variant="title">{name}</AppText>
            <AppText color="textSecondary">{text}</AppText>
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
