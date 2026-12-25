import { muscleGroupOf, type Muscle, type MuscleGroup } from '@/lib/muscles';

type Searchable = { name: string; muscle: Muscle; equipment: string };

export type ExerciseFilter = {
  query: string;
  /** Empty shows all */
  group: MuscleGroup | null;
  equipment: string | null;
};

/** What people type in a gym app, and the words the library uses. */
const SHORT_FORMS: Record<string, string[]> = {
  bb: ['barbell'],
  bw: ['bodyweight'],
  db: ['dumbbell'],
  delt: ['shoulder'],
  kb: ['kettlebell'],
  military: ['overhead'],
  ohp: ['overhead', 'press'],
  pec: ['chest'],
  rdl: ['romanian', 'deadlift'],
};

export function filterExercises<T extends Searchable>(exercises: T[], filter: ExerciseFilter): T[] {
  const { query, group, equipment } = filter;

  return search(
    exercises.filter(
      (exercise) =>
        (group === null || muscleGroupOf(exercise.muscle) === group) &&
        (equipment === null || exercise.equipment === equipment),
    ),
    query,
  );
}

/**
 * Every word you type has to be the start of a word in the name, muscle or equipment, in any order.
 * So "db pr" finds "Dumbbell Bench Press".
 */
function search<T extends Searchable>(exercises: T[], query: string): T[] {
  if (query.trim() === '') return exercises;

  const typed = toWords(query);
  if (typed.length === 0) return [];

  const inName: T[] = [];
  const inDetails: T[] = [];

  for (const exercise of exercises) {
    const name = toWords(exercise.name);
    const { muscle, equipment } = exercise;
    const details = toWords(`${muscle} ${muscleGroupOf(muscle)} ${equipment}`);

    // "chest press" should start with the Machine Chest Press, not with every press for the chest.
    // One word is different: "chest" means the muscle, so the list keeps its normal order.
    if (typed.length > 1 && containsAll(name, [], typed)) inName.push(exercise);
    else if (containsAll(name, details, typed)) inDetails.push(exercise);
  }

  return [...inName, ...inDetails];
}

function containsAll(name: string[], details: string[], typed: string[]): boolean {
  // The name is also searched without its spaces and hyphens, because people write "pushup" and
  // "pull down" for "Push-Up" and "Pulldown".
  const joined = name.map((_, index) => name.slice(index).join(''));
  const words = [...name, ...joined, ...details];

  const has = (word: string) =>
    words.some((candidate) => candidate.startsWith(word)) ||
    // Only whole words may lose their plural: "dips" finds "Dip", but "lats" not "Lateral".
    words.some((candidate) => word === `${candidate}s` || word === `${candidate}es`);

  const hasWordOrShortForm = (word: string) => {
    const meaning = SHORT_FORMS[word] ?? SHORT_FORMS[word.replace(/s$/, '')];
    return has(word) || (meaning !== undefined && meaning.every(has));
  };

  return typed.every(hasWordOrShortForm) || has(typed.join(''));
}

function toWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word !== '');
}
