import type { Goal } from '@/db/schema';

type StarterExercise = {
  /** Id from exercises.ts */
  id: string;
  sets: number;
  /** For a plank: seconds */
  reps: number;
  /** Seconds between two sets */
  rest: number;
};

export type StarterPlan = {
  /** Permanent: it stays the same when we improve the plan. */
  id: string;
  name: string;
  goal: Goal;
  /** 0 = Monday to 6 = Sunday */
  restDays: number[];
  days: { name: string; exercises: StarterExercise[] }[];
};

/**
 * The plans every user gets. A session takes about 45 to 60 minutes, with the heaviest lift first.
 * Change anything here and the app updates its database at the next start (src/db/seed.ts).
 * Weights stay empty: everyone starts somewhere else.
 */
export const STARTER_PLANS: StarterPlan[] = [
  {
    id: 'starter-beginner-full-body',
    name: 'Beginner Full Body',
    goal: 'general',
    restDays: [1, 2, 4, 5, 6],
    days: [
      {
        name: 'Full Body A',
        exercises: [
          { id: 'goblet-squat', sets: 3, reps: 10, rest: 90 },
          { id: 'dumbbell-bench-press', sets: 3, reps: 10, rest: 90 },
          { id: 'lat-pulldown', sets: 3, reps: 10, rest: 90 },
          { id: 'dumbbell-romanian-deadlift', sets: 3, reps: 10, rest: 90 },
          { id: 'plank', sets: 3, reps: 30, rest: 60 },
        ],
      },
      {
        name: 'Full Body B',
        exercises: [
          { id: 'leg-press', sets: 3, reps: 12, rest: 90 },
          { id: 'dumbbell-shoulder-press', sets: 3, reps: 10, rest: 90 },
          { id: 'seated-cable-row', sets: 3, reps: 10, rest: 90 },
          { id: 'lying-leg-curl', sets: 3, reps: 12, rest: 60 },
          { id: 'crunch', sets: 3, reps: 15, rest: 60 },
        ],
      },
    ],
  },
  {
    id: 'starter-full-body',
    name: 'Full Body',
    goal: 'general',
    restDays: [1, 3, 5, 6],
    days: [
      {
        name: 'Full Body A',
        exercises: [
          { id: 'barbell-back-squat', sets: 3, reps: 8, rest: 120 },
          { id: 'barbell-bench-press', sets: 3, reps: 8, rest: 120 },
          { id: 'barbell-row', sets: 3, reps: 8, rest: 120 },
          { id: 'dumbbell-lateral-raise', sets: 3, reps: 12, rest: 60 },
          { id: 'plank', sets: 3, reps: 45, rest: 60 },
        ],
      },
      {
        name: 'Full Body B',
        exercises: [
          { id: 'romanian-deadlift', sets: 3, reps: 8, rest: 120 },
          { id: 'overhead-press', sets: 3, reps: 8, rest: 120 },
          { id: 'lat-pulldown', sets: 3, reps: 10, rest: 90 },
          { id: 'leg-extension', sets: 3, reps: 12, rest: 60 },
          { id: 'dumbbell-curl', sets: 3, reps: 12, rest: 60 },
        ],
      },
      {
        name: 'Full Body C',
        exercises: [
          { id: 'leg-press', sets: 3, reps: 10, rest: 120 },
          { id: 'incline-dumbbell-press', sets: 3, reps: 10, rest: 90 },
          { id: 'seated-cable-row', sets: 3, reps: 10, rest: 90 },
          { id: 'hip-thrust', sets: 3, reps: 10, rest: 90 },
          { id: 'triceps-pushdown', sets: 3, reps: 12, rest: 60 },
        ],
      },
    ],
  },
  {
    id: 'starter-upper-lower',
    name: 'Upper / Lower',
    goal: 'strength',
    restDays: [2, 5, 6],
    days: [
      {
        name: 'Upper A',
        exercises: [
          { id: 'barbell-bench-press', sets: 4, reps: 5, rest: 180 },
          { id: 'barbell-row', sets: 4, reps: 6, rest: 120 },
          { id: 'overhead-press', sets: 3, reps: 6, rest: 120 },
          { id: 'lat-pulldown', sets: 3, reps: 8, rest: 90 },
          { id: 'barbell-curl', sets: 3, reps: 10, rest: 60 },
        ],
      },
      {
        name: 'Lower A',
        exercises: [
          { id: 'barbell-back-squat', sets: 4, reps: 5, rest: 180 },
          { id: 'romanian-deadlift', sets: 3, reps: 8, rest: 120 },
          { id: 'leg-press', sets: 3, reps: 10, rest: 90 },
          { id: 'standing-calf-raise', sets: 4, reps: 12, rest: 60 },
          { id: 'hanging-leg-raise', sets: 3, reps: 10, rest: 60 },
        ],
      },
      {
        name: 'Upper B',
        exercises: [
          { id: 'incline-dumbbell-press', sets: 4, reps: 8, rest: 120 },
          { id: 'pull-up', sets: 4, reps: 6, rest: 120 },
          { id: 'dumbbell-shoulder-press', sets: 3, reps: 8, rest: 90 },
          { id: 'seated-cable-row', sets: 3, reps: 10, rest: 90 },
          { id: 'triceps-pushdown', sets: 3, reps: 10, rest: 60 },
        ],
      },
      {
        name: 'Lower B',
        exercises: [
          { id: 'barbell-deadlift', sets: 3, reps: 5, rest: 180 },
          { id: 'bulgarian-split-squat', sets: 3, reps: 8, rest: 90 },
          { id: 'lying-leg-curl', sets: 3, reps: 10, rest: 90 },
          { id: 'seated-calf-raise', sets: 4, reps: 15, rest: 60 },
          { id: 'cable-crunch', sets: 3, reps: 12, rest: 60 },
        ],
      },
    ],
  },
  {
    id: 'starter-push-pull-legs',
    name: 'Push Pull Legs',
    goal: 'hypertrophy',
    restDays: [6],
    days: [
      {
        name: 'Push Day',
        exercises: [
          { id: 'barbell-bench-press', sets: 4, reps: 8, rest: 120 },
          { id: 'overhead-press', sets: 3, reps: 8, rest: 120 },
          { id: 'incline-dumbbell-press', sets: 3, reps: 10, rest: 90 },
          { id: 'dumbbell-lateral-raise', sets: 3, reps: 15, rest: 60 },
          { id: 'triceps-pushdown', sets: 3, reps: 12, rest: 60 },
        ],
      },
      {
        name: 'Pull Day',
        exercises: [
          { id: 'barbell-row', sets: 4, reps: 8, rest: 120 },
          { id: 'lat-pulldown', sets: 3, reps: 10, rest: 90 },
          { id: 'seated-cable-row', sets: 3, reps: 10, rest: 90 },
          { id: 'face-pull', sets: 3, reps: 15, rest: 60 },
          { id: 'barbell-curl', sets: 3, reps: 10, rest: 60 },
        ],
      },
      {
        name: 'Leg Day',
        exercises: [
          { id: 'barbell-back-squat', sets: 4, reps: 8, rest: 120 },
          { id: 'romanian-deadlift', sets: 3, reps: 10, rest: 120 },
          { id: 'leg-press', sets: 3, reps: 12, rest: 90 },
          { id: 'lying-leg-curl', sets: 3, reps: 12, rest: 60 },
          { id: 'standing-calf-raise', sets: 4, reps: 12, rest: 60 },
        ],
      },
      {
        name: 'Push Day',
        exercises: [
          { id: 'incline-barbell-bench-press', sets: 4, reps: 8, rest: 120 },
          { id: 'dumbbell-shoulder-press', sets: 3, reps: 10, rest: 90 },
          { id: 'cable-fly', sets: 3, reps: 12, rest: 60 },
          { id: 'dumbbell-lateral-raise', sets: 3, reps: 15, rest: 60 },
          { id: 'skull-crusher', sets: 3, reps: 10, rest: 60 },
        ],
      },
      {
        name: 'Pull Day',
        exercises: [
          { id: 'pull-up', sets: 4, reps: 8, rest: 120 },
          { id: 'one-arm-dumbbell-row', sets: 3, reps: 10, rest: 90 },
          { id: 'close-grip-lat-pulldown', sets: 3, reps: 12, rest: 90 },
          { id: 'reverse-pec-deck', sets: 3, reps: 15, rest: 60 },
          { id: 'hammer-curl', sets: 3, reps: 12, rest: 60 },
        ],
      },
      {
        name: 'Leg Day',
        exercises: [
          { id: 'leg-press', sets: 4, reps: 10, rest: 120 },
          { id: 'bulgarian-split-squat', sets: 3, reps: 10, rest: 90 },
          { id: 'leg-extension', sets: 3, reps: 12, rest: 60 },
          { id: 'seated-leg-curl', sets: 3, reps: 12, rest: 60 },
          { id: 'seated-calf-raise', sets: 4, reps: 15, rest: 60 },
        ],
      },
    ],
  },
];
