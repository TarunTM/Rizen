import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { RankPicture } from '@/components/RankPicture';
import { rankAfter, type Rank } from '@/lib/ranks';
import { spacing } from '@/theme';

/** On the summary, only if this workout brought you a new rank. */
export function NewRank({ rank }: { rank: Rank }) {
  const next = rankAfter(rank);

  return (
    <Card outlined>
      <View accessible style={styles.rank}>
        <RankPicture id={rank.id} size={PICTURE_SIZE} />
        <View style={styles.text}>
          <AppText variant="label" color="textSecondary">
            Rank unlocked
          </AppText>
          <AppText variant="title">{rank.name}</AppText>
          <AppText color="textSecondary">
            {next ? `${next.name} comes at level ${next.level}.` : 'The highest one there is.'}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const PICTURE_SIZE = 88;

const styles = StyleSheet.create({
  rank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
