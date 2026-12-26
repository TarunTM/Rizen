import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GroupIcon } from '@/components/GroupIcon';
import { Pressable } from '@/components/Pressable';
import { ProgressBar } from '@/components/ProgressBar';
import { ordinal, plural } from '@/lib/format';
import { groupPercent, yourPlace, type Group } from '@/lib/group';
import { colors, radius, size, spacing } from '@/theme';

/** One of your groups in the list: how it is doing this week, and your place in it. */
export function GroupCard({ group, onPress }: { group: Group; onPress: () => void }) {
  const { name, icon, members } = group;
  const percent = groupPercent(members);
  const place = yourPlace(group);
  const trained = members.filter(({ trainedToday }) => trainedToday).length;

  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.row}>
        <GroupIcon id={icon} />
        <View style={styles.names}>
          <AppText variant="cardTitle" numberOfLines={1}>
            {name}
          </AppText>
          <AppText color="textSecondary" numberOfLines={1}>
            {plural(members.length, 'member')}
            {trained > 0 ? ` · ${trained} trained today` : ''}
          </AppText>
        </View>
        <ChevronRight size={size.iconMedium} color={colors.textSecondary} />
      </View>
      <View style={styles.week}>
        <View style={styles.row}>
          <AppText variant="bodyStrong" style={styles.names}>
            {members.length > 1 && place ? `You’re ${ordinal(place)} this week` : 'This week'}
          </AppText>
          <AppText variant="bodyStrong" color="primary">
            {percent}%{members.length > 1 ? ' together' : ''}
          </AppText>
        </View>
        <ProgressBar progress={percent / 100} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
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
