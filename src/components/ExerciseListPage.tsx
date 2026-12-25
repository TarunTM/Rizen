import Funnel from 'lucide-react-native/icons/funnel';
import Search from 'lucide-react-native/icons/search';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Chip } from '@/components/Chip';
import { DrawingCredit } from '@/components/DrawingCredit';
import { ExerciseRow } from '@/components/ExerciseRow';
import { IconButton } from '@/components/IconButton';
import { Page } from '@/components/Page';
import { Sheet, SheetRow } from '@/components/Sheet';
import { TextField } from '@/components/TextField';
import { getExercises } from '@/db/exercises';
import { EQUIPMENT, type Equipment, type Exercise } from '@/db/schema';
import { filterExercises } from '@/lib/exerciseSearch';
import { capitalize } from '@/lib/format';
import { MUSCLE_GROUPS, type MuscleGroup } from '@/lib/muscles';
import { screenPadding, size, spacing } from '@/theme';

type ExerciseListPageProps = {
  title: string;
  /** Between the title and the search field */
  top?: ReactNode;
  /** The main button */
  bottom?: ReactNode;
  onOpen: (exercise: Exercise) => void;
  /** With this, every row has an Add button. */
  onToggle?: (exercise: Exercise) => void;
  addedIds?: ReadonlySet<string>;
  /** Another word for "Add" */
  toggleLabel?: string;
  /** Already in the workout, so these have no button */
  takenIds?: ReadonlySet<string>;
  /** Shows only this muscle group until you choose another one */
  startGroup?: MuscleGroup;
};

/** All exercises with search and filters: the library, the plan builder and the live workout. */
export function ExerciseListPage({
  title,
  top,
  bottom,
  onOpen,
  onToggle,
  addedIds,
  toggleLabel,
  takenIds,
  startGroup,
}: ExerciseListPageProps) {
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<Exercise>>(null);

  const [exercises] = useState(getExercises);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<MuscleGroup | null>(startGroup ?? null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [choosingEquipment, setChoosingEquipment] = useState(false);

  const found = useMemo(
    () => filterExercises(exercises, { query, group, equipment }),
    [exercises, query, group, equipment],
  );

  // A new search starts at the top, also if you had scrolled down before.
  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [query, group, equipment]);

  const chooseEquipment = (choice: Equipment | null) => {
    setEquipment(choice);
    setChoosingEquipment(false);
  };

  const showAll = () => {
    setQuery('');
    setGroup(null);
    setEquipment(null);
  };

  return (
    <Page
      title={title}
      action={
        <IconButton
          icon={Funnel}
          label={equipment ? `Equipment: ${equipment}` : 'Choose equipment'}
          active={equipment !== null}
          onPress={() => setChoosingEquipment(true)}
        />
      }
      top={
        <>
          {top}
          <View style={top ? styles.searchBelowTop : styles.search}>
            <TextField
              label="Search exercises"
              placeholder="Search exercises"
              icon={Search}
              compact
              value={query}
              onChangeText={setQuery}
              onClear={() => setQuery('')}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={styles.chips}
            contentContainerStyle={styles.chipsContent}
          >
            <Chip label="All" selected={group === null} onPress={() => setGroup(null)} />
            {MUSCLE_GROUPS.map((name) => (
              <Chip
                key={name}
                label={capitalize(name)}
                selected={group === name}
                onPress={() => setGroup(name)}
              />
            ))}
          </ScrollView>
        </>
      }
      bottom={bottom}
    >
      <FlatList
        ref={list}
        data={found}
        keyExtractor={(exercise) => exercise.id}
        renderItem={({ item }) => (
          <ExerciseRow
            exercise={item}
            onPress={onOpen}
            onToggle={onToggle}
            toggleLabel={toggleLabel}
            added={addedIds?.has(item.id)}
            taken={takenIds?.has(item.id)}
          />
        )}
        // Tells the list to redraw when only the added exercises change.
        extraData={addedIds}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View>
              <AppText variant="cardTitle">No exercises found</AppText>
              <AppText color="textSecondary">Try another word, muscle or equipment.</AppText>
            </View>
            <Button label="Show all exercises" variant="secondary" onPress={showAll} />
          </View>
        }
        ListFooterComponent={found.length > 0 ? DrawingCredit : undefined}
        // The first tap on a button counts, also while the keyboard is open.
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottom ? spacing.md : Math.max(insets.bottom, spacing.md) },
        ]}
      />

      <Sheet
        open={choosingEquipment}
        onClose={() => setChoosingEquipment(false)}
        title="Equipment"
      >
        <SheetRow
          label="All equipment"
          selected={equipment === null}
          onPress={() => chooseEquipment(null)}
        />
        {EQUIPMENT.map((name) => (
          <SheetRow
            key={name}
            label={capitalize(name)}
            selected={equipment === name}
            onPress={() => chooseEquipment(name)}
          />
        ))}
      </Sheet>
    </Page>
  );
}

/** How far a chip's invisible touch area sticks out above and below the drawn chip */
const CHIP_OVERHANG = (size.tapTarget - size.chipHeight) / 2;

const styles = StyleSheet.create({
  search: {
    paddingTop: spacing.ml,
  },
  searchBelowTop: {
    // The row above it, with the name of the day, already has space of its own.
    paddingTop: spacing.xs,
  },
  chips: {
    // The chips scroll to the very edge of the screen.
    marginHorizontal: -screenPadding.page,
    marginTop: spacing.md - CHIP_OVERHANG,
    flexGrow: 0,
  },
  chipsContent: {
    gap: spacing.sm,
    paddingHorizontal: screenPadding.page,
  },
  list: {
    gap: 10,
    paddingTop: spacing.ml - CHIP_OVERHANG,
    paddingHorizontal: screenPadding.page,
  },
  empty: {
    gap: spacing.md,
    paddingTop: spacing.lg,
  },
});
