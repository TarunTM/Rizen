import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAccount } from '@/cloud/account';
import { pickCharacter } from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { Character } from '@/components/Character';
import { CharacterSheet } from '@/components/CharacterSheet';
import { PillButton } from '@/components/PillButton';
import { getUser } from '@/db/user';
import { characterOf } from '@/lib/characters';
import { colors, radius, spacing } from '@/theme';

/** Your animal on the leaderboard, and a button to pick another one. Saved at once. */
export function CharacterField() {
  const userId = useAccount((account) => account.userId);
  const [picked, setPicked] = useState(() => getUser().character);
  const [open, setOpen] = useState(false);
  const character = characterOf({ id: userId ?? '', character: picked });

  return (
    <View style={styles.field}>
      <Character id={character} size={64} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">Your character</AppText>
        <AppText variant="caption" color="textSecondary">
          How your groups see you
        </AppText>
      </View>
      <PillButton
        label="Change"
        size="small"
        variant="outline"
        aria-label="Change your character"
        onPress={() => setOpen(true)}
      />
      <CharacterSheet
        open={open}
        selected={character}
        onSelect={(id) => {
          setPicked(id);
          pickCharacter(id);
        }}
        onClose={() => setOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.ms,
    paddingRight: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  text: {
    flex: 1,
    gap: spacing.xs,
  },
});
