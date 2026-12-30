import Check from 'lucide-react-native/icons/check';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Page } from '@/components/Page';
import { RankPicture } from '@/components/RankPicture';
import { Section } from '@/components/Section';
import { XPBar } from '@/components/XPBar';
import { readRank } from '@/db/rewards';
import { getWeeklyGoal } from '@/db/schedule';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { formatDate, toDay } from '@/lib/date';
import { formatNumber, plural } from '@/lib/format';
import { rankAfter, TIERS, type Rank } from '@/lib/ranks';
import { weeksLeft } from '@/lib/season';
import { MAX_RECORDS, MIN_MINUTES, MIN_SETS, workoutXp, XP } from '@/lib/xp';
import { colors, screenPadding, size, spacing } from '@/theme';

function readRanks() {
  const today = toDay(new Date());
  const { season, ...rank } = readRank(today);
  return { ...rank, season, weeks: weeksLeft(season, today), goal: getWeeklyGoal(today) };
}

/** What a full week gives, whatever your goal is */
const FULL_WEEK = XP.workouts + XP.weeklyGoal;

/** What XP, ranks and seasons are, and where you stand. */
export default function RanksScreen() {
  const { rank, seasonXp, season, weeks, goal } = useDatabaseRead(readRanks);

  const reasons = [
    { label: 'A workout from your plan', xp: workoutXp(goal, true) },
    { label: 'Any other workout', xp: workoutXp(goal, false) },
    { label: 'Your weekly goal', xp: XP.weeklyGoal },
    { label: `A new PR, up to ${MAX_RECORDS} a week`, xp: XP.record },
    { label: 'A comeback, once a month', xp: XP.comeback },
  ];

  return (
    <Page title="XP and Ranks">
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.now}>
          <RankPicture tier={rank?.tier ?? 'iron'} size={NOW_SIZE} locked={!rank} />
          <AppText variant="display" role="heading" style={styles.centered}>
            {rank ? rank.name : 'Do a workout to unlock your rank'}
          </AppText>
          <AppText color="textSecondary" style={styles.centered}>
            {describeNext(rank, seasonXp)}
          </AppText>
        </View>

        <Card style={styles.season}>
          <View style={styles.row}>
            <AppText variant="cardTitle" style={styles.label}>
              {season.name}
            </AppText>
            <AppText variant="caption" color="textSecondary">
              {weeks === 1 ? 'Last week' : `${plural(weeks, 'week')} left`}, until{' '}
              {formatDate(season.end)}
            </AppText>
          </View>
          <XPBar seasonXp={seasonXp} />
        </Card>

        <Section title={`With your goal of ${plural(goal, 'workout')} a week`}>
          <Card style={styles.list}>
            {reasons.map(({ label, xp }) => (
              <View key={label} accessible style={styles.row}>
                <AppText style={styles.label}>{label}</AppText>
                <AppText variant="bodyStrong">+{xp}</AppText>
              </View>
            ))}
          </Card>
          <AppText color="textSecondary">
            A full week gives {FULL_WEEK} XP for every goal, so more days never put anybody ahead. One
            workout a day counts, from {MIN_MINUTES} minutes and {MIN_SETS} ticked sets.
          </AppText>
        </Section>

        <Section title="Ranks">
          <Card style={styles.list}>
            {TIERS.map((tier) => (
              <TierRow
                key={tier.id}
                tier={tier}
                reached={rank !== null && seasonXp >= tier.from}
                current={rank?.tier === tier.id ? rank : null}
              />
            ))}
          </Card>
          <AppText color="textSecondary">
            Each rank has three steps, only Elite Rizen has one. A rank never goes down during a
            season. Then everybody starts fresh, and your rank stays on your profile.
          </AppText>
        </Section>
      </ScrollView>
    </Page>
  );
}

function describeNext(rank: Rank | null, seasonXp: number): string {
  if (!rank) return 'Any workout you finish unlocks Iron 1.';
  const next = rankAfter(rank);
  if (!next) return 'The highest rank there is. It is yours for this season.';
  return `${formatNumber(next.xp - seasonXp)} XP to ${next.name}`;
}

type TierRowProps = {
  tier: (typeof TIERS)[number];
  reached: boolean;
  /** Your rank, if it is one of this kind */
  current: Rank | null;
};

function TierRow({ tier: { id, name, from }, reached, current }: TierRowProps) {
  const needs = from === 0 ? 'Your first workout' : `From ${formatNumber(from)} XP`;

  return (
    <View
      accessible
      aria-label={`${name}: ${needs}${current ? `, you are ${current.name}` : reached ? ', reached' : ''}`}
      style={styles.row}
    >
      <RankPicture tier={id} size={ROW_SIZE} locked={!reached} />
      <View style={styles.label}>
        <AppText variant="cardTitle" color={reached ? 'text' : 'textSecondary'}>
          {current ? current.name : name}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {needs}
        </AppText>
      </View>
      {current ? (
        <AppText variant="captionStrong">Your rank</AppText>
      ) : reached ? (
        <Check size={size.iconSmall} color={colors.progress} strokeWidth={2.5} />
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
  season: {
    gap: spacing.ms,
  },
  list: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  label: {
    flex: 1,
    gap: 2,
  },
});
