import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GroupIcon } from '@/components/GroupIcon';
import { Pressable } from '@/components/Pressable';
import type { Day } from '@/lib/date';
import { ordinal } from '@/lib/format';
import { countTrained, yourPlace, type Group } from '@/lib/group';
import { colors, screenPadding, spacing } from '@/theme';

type GroupRowProps = { group: Group; today: Day; onPress: () => void };

/** One of your groups, as in a list of chats: its name, who trained today, and your place. */
export function GroupRow({ group, today, onPress }: GroupRowProps) {
  const { name, icon, members } = group;
  const trained = countTrained(members);
  const place = yourPlace(group, today);

  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${trained} of ${members.length} trained today, ${
        place ? `you’re ${ordinal(place)}` : 'no place yet'
      }`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <GroupIcon id={icon} />
      <View style={styles.names}>
        <AppText variant="cardTitle" numberOfLines={1}>
          {name}
        </AppText>
        <AppText color="textSecondary" numberOfLines={1}>
          {trained}/{members.length} trained today
        </AppText>
      </View>
      <AppText
        variant="statSmall"
        color={place === null ? 'textTertiary' : place === 1 ? 'amber' : 'text'}
        maxFontSizeMultiplier={1.4}
      >
        {place ? ordinal(place) : '–'}
      </AppText>
    </Pressable>
  );
}

/** Also the height of a row that is still loading */
export const GROUP_ROW_HEIGHT = 78;

const styles = StyleSheet.create({
  row: {
    minHeight: GROUP_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: screenPadding.tab,
  },
  names: {
    flex: 1,
    gap: spacing.xs,
  },
  pressed: {
    backgroundColor: colors.surface,
  },
});
