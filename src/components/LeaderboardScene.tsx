import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Character } from '@/components/Character';
import { Landscape } from '@/components/Landscape';
import { Pressable } from '@/components/Pressable';
import { Rise } from '@/components/Rise';
import { charactersOf, type CharacterId } from '@/lib/characters';
import type { Day } from '@/lib/date';
import { ordinal, plural } from '@/lib/format';
import {
  leaderboard,
  shortNames,
  type Group,
  type Member,
  type Period,
  type Standing,
} from '@/lib/group';
import { colors, gradients, radius, screenPadding, size, spacing } from '@/theme';

type LeaderboardSceneProps = {
  group: Group;
  period: Period;
  today: Day;
  onMember: (member: Member) => void;
  onInvite: () => void;
};

/**
 * Everybody on their own column. It climbs to the right, towards the sun: the higher, the closer
 * to your own goal. You are in the middle and a bit wider.
 */
export function LeaderboardScene({
  group,
  period,
  today,
  onMember,
  onInvite,
}: LeaderboardSceneProps) {
  const { width } = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const standings = leaderboard(group, period, today).reverse();
  const names = shortNames(group.members);
  const characters = charactersOf(group.members);
  const best = Math.max(...standings.map(({ share }) => share));
  const highest = Math.max(height - YOURS.head - SKY_ABOVE, LOWEST);
  const alone = group.members.length === 1;

  const yours = standings.findIndex(({ member }) => member.id === group.youId);
  const beforeYou = screenPadding.tab + yours * (OTHER.width + GAP);

  return (
    <View
      style={styles.scene}
      onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
    >
      <Landscape
        width={width}
        height={height}
        horizon={HORIZON}
        sun={{ x: width * 0.76, y: height * HORIZON - 40 }}
      />
      {height > 0 ? (
        <ScrollView
          // Another period starts from the ground again, with you in the middle.
          key={`${period} ${group.members.length}`}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: Math.max(beforeYou + (YOURS.width - width) / 2, 0), y: 0 }}
          contentContainerStyle={styles.columns}
        >
          {alone ? <EmptyColumn index={0} onPress={onInvite} /> : null}
          {standings.map((standing, index) => (
            <Rise key={standing.member.id} index={alone ? 1 : index}>
              <Column
                standing={standing}
                name={names.get(standing.member.id)!}
                character={characters.get(standing.member.id)!}
                isYou={standing.member.id === group.youId}
                period={period}
                // The first one reaches the top, also on a Monday with one workout.
                height={LOWEST + (highest - LOWEST) * (best > 0 ? standing.share / best : 0)}
                onPress={() => onMember(standing.member)}
              />
            </Rise>
          ))}
          {alone ? <EmptyColumn index={2} onPress={onInvite} /> : null}
        </ScrollView>
      ) : null}
      <View style={styles.ground} />
    </View>
  );
}

type ColumnProps = {
  standing: Standing;
  name: string;
  character: CharacterId;
  isYou: boolean;
  period: Period;
  height: number;
  onPress: () => void;
};

function Column({ standing, name, character, isYou, period, height, onPress }: ColumnProps) {
  const { place, done, goal } = standing;
  const { width, head } = isYou ? YOURS : OTHER;
  const tone = place === 1 ? TONES.first : isYou ? TONES.you : TONES.other;
  const spokenPlace = place ? `${ordinal(place)}: ` : '';

  return (
    <Pressable
      role="button"
      aria-label={`${spokenPlace}${isYou ? 'You' : name}, ${done} of ${plural(goal, 'workout')} this ${period}`}
      onPress={onPress}
      style={({ pressed }) => [styles.person, { width }, pressed && styles.pressed]}
    >
      <Character id={character} size={head} asleep={place === null} />
      <View
        style={[
          styles.column,
          isYou && styles.yourColumn,
          { height, backgroundImage: gradients[tone.fill] },
        ]}
      >
        <View style={[styles.pill, isYou && styles.yourPill]}>
          <AppText
            variant="chip"
            color={isYou ? 'onPrimary' : 'text'}
            numberOfLines={1}
            maxFontSizeMultiplier={1.2}
          >
            {isYou ? 'You' : name}
          </AppText>
        </View>
        {place ? (
          <AppText
            variant={isYou ? 'placeLarge' : 'place'}
            color={tone.place}
            maxFontSizeMultiplier={1.1}
          >
            {place}
          </AppText>
        ) : (
          <View style={styles.noPlace} />
        )}
        <AppText
          variant={isYou ? 'cardTitle' : 'bodyStrong'}
          color={tone.text}
          maxFontSizeMultiplier={1.2}
        >
          {done} of {goal}
        </AppText>
      </View>
    </Pressable>
  );
}

/** Room for a friend, as long as you are alone */
function EmptyColumn({ index, onPress }: { index: number; onPress: () => void }) {
  return (
    <Rise index={index}>
      <Pressable
        role="button"
        aria-label="Invite a friend"
        onPress={onPress}
        style={({ pressed }) => [styles.person, styles.emptyPerson, pressed && styles.pressed]}
      >
        <View style={[styles.column, styles.emptyColumn]}>
          <Plus size={size.icon} color={colors.text} />
          <AppText variant="chip" maxFontSizeMultiplier={1.2}>
            Invite
          </AppText>
        </View>
      </Pressable>
    </Rise>
  );
}

const OTHER = { width: 104, head: 92 };
const YOURS = { width: 134, head: 118 };
const GAP = 14;
/** The sky you always see above who is first */
const SKY_ABOVE = 12;
/** A column without a workout. The last part of it fades into the ground. */
const LOWEST = 188;
const FADES = 120;

/** From the top of the scene, as a part of its height */
const HORIZON = 0.5;

const TONES = {
  you: { fill: 'columnYou', place: 'placeYou', text: 'onPrimary' },
  first: { fill: 'columnFirst', place: 'placeFirst', text: 'onPrimary' },
  other: { fill: 'columnOther', place: 'placeOther', text: 'textSecondary' },
} as const;

const styles = StyleSheet.create({
  scene: {
    flexGrow: 1,
    minHeight: 400,
    overflow: 'hidden',
    backgroundImage: gradients.sky,
  },
  columns: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: GAP,
    paddingHorizontal: screenPadding.tab,
  },
  person: {
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  column: {
    alignSelf: 'stretch',
    alignItems: 'center',
    // The head stands on it.
    marginTop: -6,
    paddingHorizontal: spacing.xs,
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
  },
  yourColumn: {
    marginTop: -8,
    borderTopLeftRadius: 46,
    borderTopRightRadius: 46,
  },
  pill: {
    maxWidth: '100%',
    minHeight: 28,
    justifyContent: 'center',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.ms,
    borderRadius: radius.full,
    backgroundColor: colors.bg,
  },
  yourPill: {
    backgroundColor: colors.text,
  },
  noPlace: {
    height: spacing.xs,
  },
  emptyPerson: {
    width: OTHER.width,
  },
  emptyColumn: {
    height: LOWEST + 40,
    gap: spacing.sm,
    paddingTop: spacing.lg,
    borderWidth: size.outline,
    borderBottomWidth: 0,
    borderStyle: 'dashed',
    borderColor: colors.chartMuted,
  },
  ground: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: FADES,
    backgroundImage: gradients.ground,
    // Taps go to the columns below it.
    pointerEvents: 'none',
  },
});
