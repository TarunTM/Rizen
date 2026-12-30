import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { RankPicture } from '@/components/RankPicture';
import { formatNumber } from '@/lib/format';
import { rankAfter, type Rank } from '@/lib/ranks';
import { spacing } from '@/theme';

/** On the summary, only if this workout brought you a new rank. */
export function NewRank({ rank }: { rank: Rank }) {
  const next = rankAfter(rank);

  return (
    <Card>
      <View accessible style={styles.rank}>
        <RankPicture tier={rank.tier} size={PICTURE_SIZE} />
        <View style={styles.text}>
          <AppText variant="caption" color="textTertiary">
            New rank
          </AppText>
          <AppText variant="title">{rank.name}</AppText>
          <AppText color="textSecondary">
            {next
              ? `${formatNumber(next.xp - rank.xp)} XP from here to ${next.name}.`
              : 'The highest one there is.'}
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
