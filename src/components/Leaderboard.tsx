import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { PillButton } from '@/components/PillButton';
import { Pressable } from '@/components/Pressable';
import { canNudge, leaderboard, type Group, type Member } from '@/lib/group';
import { colors, radius, size, spacing } from '@/theme';

type LeaderboardProps = {
  group: Group;
  onNudge: (member: Member) => void;
  /** Opens what the owner can do with a member. Not given to others. */
  onMember?: (member: Member) => void;
};

/** Everybody's week, by how much of their own goal they reached. */
export function Leaderboard({ group, onNudge, onMember }: LeaderboardProps) {
  return (
    <View style={styles.card}>
      {leaderboard(group).map(({ member, place, percent }) => {
        const isYou = member.id === group.youId;
        const { done, goal } = member;
        return (
          <View key={member.id} style={[styles.row, isYou && styles.you]}>
            <Pressable
              role={onMember && !isYou ? 'button' : undefined}
              aria-label={`${place}. ${isYou ? 'You' : member.name}: ${done} of ${goal} workouts, ${percent} percent${member.trainedToday ? ', trained today' : ''}`}
              disabled={!onMember || isYou}
              onPress={() => onMember?.(member)}
              style={({ pressed }) => [styles.person, pressed && styles.pressed]}
            >
              <AppText
                variant="statSmall"
                color={place === 1 && percent > 0 ? 'amber' : 'textSecondary'}
                maxFontSizeMultiplier={1.2}
                style={styles.place}
              >
                {place}
              </AppText>
              <Avatar name={member.name} size="small" />
              <View style={styles.names}>
                <AppText variant="rowTitle" color={isYou ? 'primary' : 'text'} numberOfLines={1}>
                  {isYou ? 'You' : member.name}
                </AppText>
                <View style={styles.numbers}>
                  <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                    {done} of {goal}
                  </AppText>
                  {member.trainedToday ? (
                    <View style={styles.today}>
                      <Check size={size.iconTiny} color={colors.primary} strokeWidth={3} />
                      <AppText variant="captionStrong" color="primary">
                        Today
                      </AppText>
                    </View>
                  ) : member.nudgedToday && !isYou ? (
                    <AppText variant="caption" color="textSecondary">
                      Nudged
                    </AppText>
                  ) : null}
                </View>
              </View>
              <AppText variant="statSmall" maxFontSizeMultiplier={1.2}>
                {percent}%
              </AppText>
            </Pressable>
            {canNudge(member, group.youId) ? (
              <PillButton
                label="Nudge"
                size="small"
                variant="outline"
                aria-label={`Nudge ${member.name}`}
                onPress={() => onNudge(member)}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingHorizontal: spacing.ms,
    borderRadius: radius.option,
  },
  you: {
    backgroundColor: colors.primaryFill,
  },
  person: {
    flex: 1,
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  place: {
    minWidth: 20,
    textAlign: 'center',
  },
  names: {
    flex: 1,
    gap: spacing.xs,
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  today: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
});
