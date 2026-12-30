import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { RankPicture } from '@/components/RankPicture';
import type { Rank } from '@/lib/ranks';
import type { Season } from '@/lib/season';
import { spacing } from '@/theme';

/** Your rank of every season that is over. It stays yours. */
export function PastRanks({ ranks }: { ranks: { season: Season; rank: Rank }[] }) {
  return (
    <Card style={styles.card}>
      {ranks.map(({ season, rank }) => (
        <View key={season.start} accessible style={styles.row}>
          <RankPicture tier={rank.tier} size={PICTURE_SIZE} />
          <AppText variant="rowTitle" style={styles.name}>
            {rank.name}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {season.name} {season.year}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const PICTURE_SIZE = 40;

const styles = StyleSheet.create({
  card: {
    gap: spacing.ms,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  name: {
    flex: 1,
  },
});
