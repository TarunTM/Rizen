/** In the order of the filter chips. */
export const MUSCLE_GROUPS = ['chest', 'back', 'legs', 'arms', 'shoulders', 'core'] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

/** Every muscle an exercise can train, with the filter chip it belongs to. */
const GROUP_OF = {
  chest: 'chest',

  lats: 'back',
  'upper back': 'back',
  'lower back': 'back',
  traps: 'back',

  quads: 'legs',
  hamstrings: 'legs',
  glutes: 'legs',
  calves: 'legs',
  'inner thighs': 'legs',
  'outer thighs': 'legs',

  biceps: 'arms',
  triceps: 'arms',
  forearms: 'arms',

  shoulders: 'shoulders',
  'rear shoulders': 'shoulders',
  'rotator cuff': 'shoulders',

  abs: 'core',
  obliques: 'core',
} as const satisfies Record<string, MuscleGroup>;

export type Muscle = keyof typeof GROUP_OF;

export const MUSCLES = Object.keys(GROUP_OF) as [Muscle, ...Muscle[]];

export function muscleGroupOf(muscle: Muscle): MuscleGroup {
  return GROUP_OF[muscle];
}
