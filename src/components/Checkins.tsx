import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { LinkButton } from '@/components/LinkButton';
import { formatPastDay, type Day } from '@/lib/date';
import type { Checkin, Group } from '@/lib/group';
import { spacing } from '@/theme';

/** Who trained today. The app writes these lines itself, nobody posts anything. */
export function Checkins({ group, today }: { group: Group; today: Day }) {
  const [open, setOpen] = useState(false);
  const now = group.checkins.filter(({ date }) => date === today);
  const earlier = group.checkins.filter(({ date }) => date !== today);

  const line = (checkin: Checkin) => {
    const isYou = checkin.userId === group.youId;
    const name = isYou ? 'You' : group.members.find(({ id }) => id === checkin.userId)?.name;
    if (!name) return null;
    return (
      <View key={`${checkin.userId} ${checkin.id}`} style={styles.row}>
        <Avatar name={isYou ? (memberName(group) ?? name) : name} size="small" />
        <View style={styles.text}>
          <AppText variant="bodyStrong">
            {name}{' '}
            <AppText color="textSecondary">finished {checkin.workout}</AppText>
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {checkin.date === today ? '' : `${formatPastDay(checkin.date, today)} · `}
            {Math.max(checkin.minutes, 1)} min
          </AppText>
        </View>
      </View>
    );
  };

  return (
    <Card>
      {now.length > 0 ? (
        now.map(line)
      ) : (
        <AppText color="textSecondary">Nobody has trained yet today. You could be first.</AppText>
      )}
      {open ? earlier.map(line) : null}
      {earlier.length > 0 ? (
        <LinkButton
          label={open ? 'Show less' : `Earlier this week (${earlier.length})`}
          onPress={() => setOpen(!open)}
        />
      ) : null}
    </Card>
  );
}

/** Your own name, for your initials */
const memberName = ({ members, youId }: Group) => members.find(({ id }) => id === youId)?.name;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingVertical: spacing.xs,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
});
