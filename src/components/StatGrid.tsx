import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { spacing, type ColorToken } from '@/theme';

export type StatCard = { label: string; value: string; color?: ColorToken };

/** Big coloured numbers, two next to each other. */
export function StatGrid({ stats }: { stats: StatCard[] }) {
  return (
    <View style={styles.grid}>
      {stats.map(({ label, value, color }) => (
        <Card key={label} outlined accessible style={styles.card}>
          <AppText variant="caption" color="textSecondary">
            {label}
          </AppText>
          <AppText variant="stat" color={color} numberOfLines={1} adjustsFontSizeToFit>
            {value}
          </AppText>
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.ms,
  },
  card: {
    // Wide enough that only two fit in a row, and they share the room that is left.
    flexBasis: '40%',
    flexGrow: 1,
  },
});
