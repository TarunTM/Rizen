import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Character } from '@/components/Character';
import { Pressable } from '@/components/Pressable';
import { Sheet, SheetButtons } from '@/components/Sheet';
import { CHARACTER_IDS, CHARACTERS, type CharacterId } from '@/lib/characters';
import { colors, radius, size, spacing } from '@/theme';

type CharacterSheetProps = {
  open: boolean;
  selected: CharacterId;
  onSelect: (id: CharacterId) => void;
  onClose: () => void;
};

/** Which animal are you? */
export function CharacterSheet({ open, selected, onSelect, onClose }: CharacterSheetProps) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Pick your character"
      text="This is how your groups see you. It sleeps until you train."
    >
      <View style={styles.grid}>
        {CHARACTER_IDS.map((id) => (
          <Pressable
            key={id}
            role="button"
            aria-label={CHARACTERS[id]}
            aria-selected={id === selected}
            onPress={() => onSelect(id)}
            style={({ pressed }) => [
              styles.choice,
              id === selected && styles.selected,
              pressed && styles.pressed,
            ]}
          >
            <Character id={id} size={PICTURE} />
          </Pressable>
        ))}
      </View>
      <SheetButtons>
        <Button label="Done" variant="secondary" onPress={onClose} />
      </SheetButtons>
    </Sheet>
  );
}

const PICTURE = 72;

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  choice: {
    // Four next to each other, also on a small phone
    width: '23%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.cardLarge,
    borderWidth: size.outline,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: colors.text,
    backgroundColor: colors.surface2,
  },
  pressed: {
    opacity: 0.7,
  },
});
