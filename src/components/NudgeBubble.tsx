import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Character } from '@/components/Character';
import { charactersOf } from '@/lib/characters';
import { nudgeFrom, shortNames, type Group } from '@/lib/group';
import { colors, radius, spacing } from '@/theme';

/** Somebody nudged you today, and you haven't trained yet. It looks like a message from them. */
export function NudgeBubble({ group }: { group: Group }) {
  const from = nudgeFrom(group);
  const sender = from === null ? undefined : group.members.find(({ name }) => name === from);
  if (!sender) return null;

  return (
    <View style={styles.row}>
      <Character id={charactersOf(group.members).get(sender.id)!} size={44} />
      <View style={styles.bubble}>
        <AppText variant="chip" color="progress">
          {shortNames(group.members).get(sender.id)}
        </AppText>
        <AppText>Let’s get back in, even for 15 minutes.</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  bubble: {
    flexShrink: 1,
    gap: 2,
    paddingHorizontal: spacing.ms,
    paddingVertical: 10,
    borderRadius: radius.card,
    // The corner that points at who says it
    borderBottomLeftRadius: 4,
    backgroundColor: colors.surface2,
  },
});
