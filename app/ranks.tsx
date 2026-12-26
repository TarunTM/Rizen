import Check from 'lucide-react-native/icons/check';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Page } from '@/components/Page';
import { RankPicture } from '@/components/RankPicture';
import { XPBar } from '@/components/XPBar';
import { getFirstDay } from '@/db/history';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { getUser } from '@/db/user';
import { formatNumber } from '@/lib/format';
import { rankAfter, rankOf, RANKS, type Rank } from '@/lib/ranks';
import { levelOf, MAX_RECORDS, MIN_MINUTES, MIN_SETS, XP, xpToReach } from '@/lib/xp';
import { colors, screenPadding, size, spacing } from '@/theme';

const readRanks = () => ({ lifetimeXp: getUser().xp, trained: getFirstDay() !== null });

const REASONS = [
  { label: 'A workout from your plan', xp: XP.planned },
  { label: 'Any other workout', xp: XP.unplanned },
  { label: `Each new PR, up to ${MAX_RECORDS} per workout`, xp: XP.record },
  { label: 'Reaching your weekly goal', xp: XP.weeklyGoal },
  { label: 'A comeback after a break', xp: XP.comeback },
];

/** What XP, levels and ranks are, and where you stand. */
export default function RanksScreen() {
  const { lifetimeXp, trained } = useDatabaseRead(readRanks);
  const { level, xp, target } = levelOf(lifetimeXp);
  const rank = rankOf(level, trained);
  const next = rankAfter(rank);

  return (
    <Page title="XP and Ranks">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.now}>
          <RankPicture id={rank?.id ?? 'iron'} size={NOW_SIZE} locked={!rank} />
          <AppText variant="display" role="heading" style={styles.centered}>
            {rank ? rank.name : 'Do a workout to unlock your rank'}
          </AppText>
          <AppText color="textSecondary" style={styles.centered}>
            {describeNext(rank, next, lifetimeXp)}
          </AppText>
        </View>

        <Card outlined>
          <AppText variant="cardTitle">Level {level}</AppText>
          <XPBar xp={xp} target={target} />
        </Card>

        <View style={styles.section}>
          <AppText variant="heading" role="heading">
            How you earn XP
          </AppText>
          <Card outlined style={styles.list}>
            {REASONS.map(({ label, xp: earned }) => (
              <View key={label} accessible style={styles.reason}>
                <AppText style={styles.label}>{label}</AppText>
                <AppText variant="bodyStrong" color="primary">
                  +{earned}
                </AppText>
              </View>
            ))}
          </Card>
          <AppText color="textSecondary">
            A workout earns XP from {MIN_MINUTES} minutes and {MIN_SETS} ticked sets. How much you lift
            makes no difference: showing up does. XP never goes down, also not after a break.
          </AppText>
        </View>

        <View style={styles.section}>
          <AppText variant="heading" role="heading">
            Ranks
          </AppText>
          <Card outlined style={styles.list}>
            {RANKS.map((item) => (
              <RankRow
                key={item.id}
                rank={item}
                reached={rank !== null && level >= item.level}
                current={item === rank}
              />
            ))}
          </Card>
          <AppText color="textSecondary">
            Each level needs a little more XP than the one before: {formatNumber(XP_LEVEL_1)} for the
            first, then {formatNumber(XP_STEP)} more every time.
          </AppText>
        </View>
      </ScrollView>
    </Page>
  );
}

const XP_LEVEL_1 = levelOf(0).target;
const XP_STEP = levelOf(XP_LEVEL_1).target - XP_LEVEL_1;

function describeNext(rank: Rank | null, next: Rank | null, lifetimeXp: number): string {
  if (!rank) return 'Your first one is Iron. Any workout you finish counts.';
  if (!next) return 'The highest rank there is. It stays yours.';
  return `${formatNumber(xpToReach(next.level) - lifetimeXp)} XP to ${next.name}`;
}

type RankRowProps = { rank: Rank; reached: boolean; current: boolean };

function RankRow({ rank: { id, name, level }, reached, current }: RankRowProps) {
  const needs =
    level === 1 ? 'Your first workout' : `Level ${level} · ${formatNumber(xpToReach(level))} XP`;

  return (
    <View
      accessible
      aria-label={`${name}: ${needs}${current ? ', your rank' : reached ? ', reached' : ''}`}
      style={styles.rank}
    >
      <RankPicture id={id} size={ROW_SIZE} locked={!reached} />
      <View style={styles.label}>
        <AppText variant="cardTitle" color={reached ? 'text' : 'textSecondary'}>
          {name}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {needs}
        </AppText>
      </View>
      {current ? (
        <AppText variant="captionStrong" color="primary">
          Your rank
        </AppText>
      ) : reached ? (
        <Check size={size.iconSmall} color={colors.primary} strokeWidth={2.5} />
      ) : null}
    </View>
  );
}

const NOW_SIZE = 140;
const ROW_SIZE = 56;

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
  now: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  centered: {
    textAlign: 'center',
  },
  section: {
    gap: spacing.ms,
  },
  list: {
    gap: spacing.md,
  },
  reason: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  rank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  label: {
    flex: 1,
    gap: 2,
  },
});
