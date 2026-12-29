import UserMinus from 'lucide-react-native/icons/user-minus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Character } from '@/components/Character';
import { Sheet, SheetButtons, SheetRow } from '@/components/Sheet';
import { charactersOf } from '@/lib/characters';
import { formatDuration, formatPastDay, type Day } from '@/lib/date';
import { plural } from '@/lib/format';
import { canNudge, shortNames, type Group, type Member } from '@/lib/group';
import { colors, radius, spacing } from '@/theme';

type MemberSheetProps = {
  group: Group;
  member: Member;
  today: Day;
  onClose: () => void;
  onNudge: () => void;
  onRemove: () => void;
  /** For yourself: another animal */
  onChangeCharacter: () => void;
};

/** Somebody's week: which workouts they finished, and when. The app writes these lines itself. */
export function MemberSheet({
  group,
  member,
  today,
  onClose,
  onNudge,
  onRemove,
  onChangeCharacter,
}: MemberSheetProps) {
  const { id, name, done, goal, trainedToday, nudgedToday } = member;
  const isYou = id === group.youId;
  const firstName = shortNames(group.members).get(id)!;
  const workouts = group.checkins.filter(({ userId }) => userId === id);
  const nudgeable = canNudge(member, group.youId);

  return (
    <Sheet
      open
      onClose={onClose}
      title={isYou ? 'You' : name}
      text={`${done} of ${plural(goal, 'workout')} this week`}
    >
      <View style={styles.week}>
        <Character id={charactersOf(group.members).get(id)!} size={96} asleep={!trainedToday} />
        <View style={styles.workouts}>
          {workouts.length === 0 ? (
            <AppText color="textSecondary">
              {isYou
                ? 'Your week starts with the first one.'
                : `No workout yet.${nudgeable ? ' A nudge may help.' : ''}`}
            </AppText>
          ) : (
            workouts.map((workout) => (
              <View key={workout.id} style={styles.workout}>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {workout.workout}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {formatPastDay(workout.date, today)}, {formatDuration(workout.minutes * 60_000)}
                </AppText>
              </View>
            ))
          )}
        </View>
      </View>
      <SheetButtons>
        {nudgeable ? (
          <Button label={`Nudge ${firstName}`} flat onPress={onNudge} />
        ) : nudgedToday && !isYou && !trainedToday ? (
          <AppText color="textSecondary" style={styles.nudged}>
            {firstName} got a nudge today.
          </AppText>
        ) : null}
        {isYou ? (
          <Button label="Change character" variant="secondary" onPress={onChangeCharacter} />
        ) : null}
      </SheetButtons>
      {group.ownerId === group.youId && !isYou ? (
        <SheetRow icon={UserMinus} label="Remove from group" danger onPress={onRemove} />
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  week: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface2,
  },
  workouts: {
    flex: 1,
    gap: spacing.ms,
  },
  workout: {
    gap: 2,
  },
  nudged: {
    paddingVertical: spacing.sm,
    textAlign: 'center',
  },
});
