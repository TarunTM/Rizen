import UserPlus from 'lucide-react-native/icons/user-plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GroupIcon } from '@/components/GroupIcon';
import { PillButton } from '@/components/PillButton';
import { ProgressBar } from '@/components/ProgressBar';
import { plural } from '@/lib/format';
import { groupPercent, type Group } from '@/lib/group';
import { gradients, radius, spacing } from '@/theme';

/** The group, and how everybody together is doing this week */
export function GroupHeaderCard({ group, onInvite }: { group: Group; onInvite: () => void }) {
  const percent = groupPercent(group.members);

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <GroupIcon id={group.icon} />
        <View style={styles.names}>
          <AppText variant="title" role="heading" numberOfLines={1}>
            {group.name}
          </AppText>
          <AppText color="textSecondary">{plural(group.members.length, 'member')}</AppText>
        </View>
        <PillButton label="Invite" icon={UserPlus} size="small" variant="outline" onPress={onInvite} />
      </View>
      <View style={styles.week}>
        <View style={styles.row}>
          <AppText variant="bodyStrong" style={styles.names}>
            Together this week
          </AppText>
          <AppText variant="statSmall">
            {percent}%
          </AppText>
        </View>
        <ProgressBar progress={percent / 100} />
        <AppText variant="caption" color="textSecondary">
          The average of everybody’s own weekly goal
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.cardLarge,
    backgroundImage: gradients.currentPlan,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
  },
  names: {
    flex: 1,
    gap: spacing.xs,
  },
  week: {
    gap: spacing.sm,
  },
});
