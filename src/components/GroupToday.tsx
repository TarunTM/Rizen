import Check from 'lucide-react-native/icons/check';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Character } from '@/components/Character';
import { PillButton } from '@/components/PillButton';
import { Pressable } from '@/components/Pressable';
import { charactersOf } from '@/lib/characters';
import {
  canNudge,
  countTrained,
  peopleToday,
  shortNames,
  type Group,
  type Member,
} from '@/lib/group';
import { colors, radius, spacing } from '@/theme';

type GroupTodayProps = {
  group: Group;
  onMember: (member: Member) => void;
  onNudge: (member: Member) => void;
};

/** Who is awake: everybody who trained today has colour, the others still sleep. */
export function GroupToday({ group, onMember, onNudge }: GroupTodayProps) {
  const { members, youId } = group;
  const names = shortNames(members);
  const characters = charactersOf(members);
  const people = peopleToday(group);
  // Without anybody to nudge, that line would only be empty space.
  const hasNudges = people.some((member) => canNudge(member, youId) || member.nudgedToday);

  return (
    <View style={styles.card}>
      <View style={styles.title}>
        <AppText variant="cardTitle" role="heading">
          Today
        </AppText>
        <AppText color="textSecondary">
          {countTrained(members)} of {members.length} trained
        </AppText>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.people}
      >
        {people.map((member) => {
          const name = member.id === youId ? 'You' : names.get(member.id)!;
          return (
            <View key={member.id} style={styles.person}>
              <Pressable
                role="button"
                aria-label={`${name}, ${member.trainedToday ? 'trained today' : 'not yet today'}`}
                onPress={() => onMember(member)}
                style={({ pressed }) => [styles.face, pressed && styles.pressed]}
              >
                <View>
                  <Character
                    id={characters.get(member.id)!}
                    size={FACE}
                    asleep={!member.trainedToday}
                  />
                  {member.trainedToday ? (
                    <View style={styles.check}>
                      <Check size={12} color={colors.onPrimary} strokeWidth={3.5} />
                    </View>
                  ) : null}
                </View>
                <AppText
                  variant="captionStrong"
                  color={member.trainedToday ? 'text' : 'textSecondary'}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.3}
                >
                  {name}
                </AppText>
              </Pressable>
              {canNudge(member, youId) ? (
                <PillButton
                  label="Nudge"
                  size="small"
                  variant="outline"
                  aria-label={`Nudge ${name}`}
                  onPress={() => onNudge(member)}
                />
              ) : hasNudges ? (
                <View style={styles.noNudge}>
                  {member.nudgedToday && !member.trainedToday && member.id !== youId ? (
                    <AppText variant="caption" color="textSecondary" maxFontSizeMultiplier={1.3}>
                      Nudged
                    </AppText>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const FACE = 60;
const CHECK = 22;

const styles = StyleSheet.create({
  card: {
    gap: spacing.ms,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderRadius: radius.sheetLarge,
    backgroundColor: colors.surface,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.ml,
  },
  people: {
    flexGrow: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.ms,
  },
  person: {
    width: 76,
    alignItems: 'center',
  },
  face: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: spacing.xs,
    paddingBottom: spacing.xs,
  },
  check: {
    position: 'absolute',
    right: -2,
    bottom: 0,
    width: CHECK,
    height: CHECK,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.progress,
  },
  noNudge: {
    height: 48,
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
