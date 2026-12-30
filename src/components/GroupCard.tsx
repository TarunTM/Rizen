import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Character } from '@/components/Character';
import { GroupIcon } from '@/components/GroupIcon';
import { Pressable } from '@/components/Pressable';
import { characterOf, charactersOf } from '@/lib/characters';
import type { Day } from '@/lib/date';
import { ordinal } from '@/lib/format';
import { countTrained, membersInRow, yourPlace, type Group } from '@/lib/group';
import { colors, glass, radius, screenPadding, spacing } from '@/theme';

type GroupCardProps = { group: Group; today: Day; onPress: () => void };

/** One of your groups: who is awake today, and your place this week. */
export function GroupCard({ group, today, onPress }: GroupCardProps) {
  const { name, icon, members } = group;
  const { width } = useWindowDimensions();
  const trained = countTrained(members);
  const place = yourPlace(group, today);
  const characters = charactersOf(members);
  const inside = width - 2 * (screenPadding.tab + spacing.md + 1);
  const { others, more, you } = membersInRow(
    group,
    Math.floor((inside + spacing.sm) / (FACE + spacing.sm)),
  );

  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${trained} of ${members.length} trained today, ${
        place ? `you’re ${ordinal(place)} of ${members.length}` : 'no place yet'
      }`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.group}>
        <GroupIcon id={icon} />
        <View style={styles.names}>
          <AppText variant="cardTitle" numberOfLines={1}>
            {name}
          </AppText>
          <AppText color="textSecondary">
            {trained} of {members.length} trained today
          </AppText>
        </View>
        {place ? (
          <View style={styles.place}>
            <AppText
              variant="stat"
              color={place === 1 ? 'amber' : 'text'}
              maxFontSizeMultiplier={1.3}
            >
              {ordinal(place)}
            </AppText>
            <AppText variant="caption" color="textTertiary">
              of {members.length}
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.members}>
        {others.map((member) => (
          <Character
            key={member.id}
            id={characters.get(member.id)!}
            size={FACE}
            asleep={!member.trainedToday}
          />
        ))}
        {more > 0 ? (
          <View style={styles.more}>
            <AppText variant="tag" color="textSecondary" maxFontSizeMultiplier={1.2}>
              +{more}
            </AppText>
          </View>
        ) : null}
        {you ? (
          you.character ? (
            <Character id={characterOf(you)} size={FACE} asleep={!you.trainedToday} />
          ) : (
            <Avatar name={you.name} size="small" quiet={!you.trainedToday} />
          )
        ) : null}
      </View>
    </Pressable>
  );
}

const FACE = 38;

const styles = StyleSheet.create({
  card: {
    ...glass.card,
    gap: 14,
    padding: spacing.md,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  names: {
    flex: 1,
    gap: spacing.xs,
  },
  place: {
    alignItems: 'flex-end',
    gap: 2,
  },
  members: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  more: {
    width: FACE,
    height: FACE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.fill,
  },
  pressed: {
    opacity: 0.7,
  },
});
