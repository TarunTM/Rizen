import type { Equipment } from '@/db/schema';
import type { Muscle } from '@/lib/muscles';

export type LibraryExercise = {
  /** Permanent: plans and history point to it. Never change it, and never use one again. */
  id: string;
  name: string;
  muscle: Muscle;
  equipment: Equipment;
  /** Two or three short tips, in the order you need them */
  cues: string[];
};

/**
 * The exercise library. Lists show it in this order, so the common lifts come first.
 * Change anything here and the app updates its database at the next start (src/db/seed.ts).
 * If the id has a drawing in drawings.ts, the app shows it. If not, it shows a dumbbell.
 */
export const EXERCISES: LibraryExercise[] = [
  // ───────────────────────── The common lifts ─────────────────────────
  {
    id: 'barbell-bench-press', name: 'Barbell Bench Press', muscle: 'chest', equipment: 'barbell',
    cues: [
      'Squeeze your shoulder blades together and keep both feet flat.',
      'Lower the bar to your mid-chest with your elbows tucked in a little.',
      'Press up until your arms are straight.',
    ],
  },
  {
    id: 'barbell-back-squat', name: 'Barbell Back Squat', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Rest the bar on your upper back, not on your neck.',
      'Sit down between your hips with your chest up.',
      'Push through your whole foot, knees in line with your toes.',
    ],
  },
  {
    id: 'barbell-deadlift', name: 'Barbell Deadlift', muscle: 'lower back', equipment: 'barbell',
    cues: [
      'Stand with the bar over the middle of your feet.',
      'Keep your back flat and the bar close to your legs.',
      "Push the floor away and stand tall. Don't lean back at the top.",
    ],
  },
  {
    id: 'overhead-press', name: 'Barbell Overhead Press', muscle: 'shoulders', equipment: 'barbell',
    cues: [
      'Start with the bar at your collarbone, hands just outside your shoulders.',
      "Squeeze your glutes so your lower back doesn't arch.",
      'Press straight up and finish with the bar over your head, not in front of it.',
    ],
  },
  {
    id: 'pull-up', name: 'Pull-Up', muscle: 'lats', equipment: 'bodyweight',
    cues: [
      'Hang with your palms facing away, a little wider than your shoulders.',
      'Pull your elbows down towards your ribs.',
      'Lower yourself until your arms are straight.',
    ],
  },
  {
    id: 'barbell-row', name: 'Barbell Row', muscle: 'upper back', equipment: 'barbell',
    cues: [
      'Bend at your hips and keep your back flat.',
      'Pull the bar to your lower ribs.',
      'Lower it slowly until your arms are straight.',
    ],
  },
  {
    id: 'lat-pulldown', name: 'Lat Pulldown', muscle: 'lats', equipment: 'cable',
    cues: [
      'Lock your thighs under the pads.',
      'Pull the bar to your upper chest, not behind your neck.',
      'Let it rise slowly until your arms are straight.',
    ],
  },
  {
    id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Set the bench to about 30 degrees.',
      'Lower the dumbbells to the sides of your upper chest.',
      'Press up without banging the dumbbells together.',
    ],
  },
  {
    id: 'leg-press', name: 'Leg Press', muscle: 'quads', equipment: 'machine',
    cues: [
      'Place your feet shoulder-width apart in the middle of the plate.',
      'Lower until your knees are at about 90 degrees, hips flat on the seat.',
      "Push through your heels and don't lock your knees hard.",
    ],
  },
  {
    id: 'dumbbell-shoulder-press', name: 'Dumbbell Shoulder Press', muscle: 'shoulders', equipment: 'dumbbell',
    cues: [
      'Sit tall with your back against the bench.',
      'Start with the dumbbells next to your ears.',
      'Press up without arching your lower back.',
    ],
  },
  {
    id: 'romanian-deadlift', name: 'Romanian Deadlift', muscle: 'hamstrings', equipment: 'barbell',
    cues: [
      'Keep a soft bend in your knees.',
      'Push your hips back and slide the bar down your thighs.',
      'Stop when your hamstrings feel tight, then stand up tall.',
    ],
  },
  {
    id: 'one-arm-dumbbell-row', name: 'One-Arm Dumbbell Row', muscle: 'lats', equipment: 'dumbbell',
    cues: [
      'Rest one hand and one knee on the bench, back flat.',
      'Pull the dumbbell towards your hip.',
      'Lower it slowly without twisting your body.',
    ],
  },
  {
    id: 'seated-cable-row', name: 'Seated Cable Row', muscle: 'upper back', equipment: 'cable',
    cues: [
      'Sit tall with your knees slightly bent.',
      'Pull the handle to your belly and squeeze your shoulder blades.',
      'Reach forward slowly without rounding your back.',
    ],
  },
  {
    id: 'dumbbell-lateral-raise', name: 'Dumbbell Lateral Raise', muscle: 'shoulders', equipment: 'dumbbell',
    cues: [
      'Keep a soft bend in your elbows.',
      'Raise your arms out to the sides until they reach shoulder height.',
      'Lower slowly. If you have to swing, go lighter.',
    ],
  },
  {
    id: 'triceps-pushdown', name: 'Triceps Pushdown', muscle: 'triceps', equipment: 'cable',
    cues: [
      'Keep your elbows close to your sides.',
      'Push down until your arms are straight.',
      'Let the bar rise slowly to chest height.',
    ],
  },
  {
    id: 'barbell-curl', name: 'Barbell Curl', muscle: 'biceps', equipment: 'barbell',
    cues: [
      'Keep your elbows next to your ribs.',
      'Curl up without leaning back.',
      'Lower the bar slowly until your arms are straight.',
    ],
  },
  {
    id: 'dumbbell-curl', name: 'Dumbbell Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Stand tall with your palms facing forward.',
      'Curl both dumbbells without moving your elbows.',
      'Lower slowly, all the way down.',
    ],
  },
  {
    id: 'cable-fly', name: 'Cable Fly', muscle: 'chest', equipment: 'cable',
    cues: [
      'Step forward so the cables pull your arms back.',
      'Keep a soft bend in your elbows the whole time.',
      'Bring your hands together in front of you and squeeze.',
    ],
  },
  {
    id: 'push-up', name: 'Push-Up', muscle: 'chest', equipment: 'bodyweight',
    cues: [
      'Place your hands a little wider than your shoulders.',
      'Keep your body in one straight line from head to heels.',
      'Lower your chest close to the floor, then push away.',
    ],
  },
  {
    id: 'leg-extension', name: 'Leg Extension', muscle: 'quads', equipment: 'machine',
    cues: [
      "Line up your knees with the machine's hinge.",
      'Straighten your legs and pause at the top.',
      "Lower slowly. Don't let the weight drop.",
    ],
  },
  {
    id: 'lying-leg-curl', name: 'Lying Leg Curl', muscle: 'hamstrings', equipment: 'machine',
    cues: [
      'Set the pad just above your heels.',
      'Curl up while your hips stay on the bench.',
      'Lower slowly until your legs are almost straight.',
    ],
  },
  {
    id: 'hip-thrust', name: 'Barbell Hip Thrust', muscle: 'glutes', equipment: 'barbell',
    cues: [
      'Rest your upper back on a bench, with a pad between the bar and your hips.',
      'Push through your heels until your hips are level with your knees.',
      'Squeeze your glutes at the top and keep your chin down.',
    ],
  },
  {
    id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Keep your feet flat and your shoulder blades together.',
      'Lower the dumbbells to the sides of your chest.',
      'Press up until your arms are straight.',
    ],
  },
  {
    id: 'chest-dip', name: 'Chest Dip', muscle: 'chest', equipment: 'bodyweight',
    cues: [
      'Lean forward a little so your chest does the work.',
      'Lower until your elbows are at about 90 degrees.',
      'Push up without swinging.',
    ],
  },
  {
    id: 'face-pull', name: 'Face Pull', muscle: 'rear shoulders', equipment: 'cable',
    cues: [
      'Set the rope at eye level or a little higher.',
      'Pull it towards your face with your elbows high.',
      'Squeeze your shoulder blades, then return slowly.',
    ],
  },
  {
    id: 'hammer-curl', name: 'Hammer Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Hold the dumbbells with your palms facing each other.',
      'Curl up without swinging your body.',
      'Lower slowly, all the way down.',
    ],
  },
  {
    id: 'skull-crusher', name: 'Skull Crusher', muscle: 'triceps', equipment: 'barbell',
    cues: [
      'Point your elbows at the ceiling and keep them still.',
      'Lower the bar slowly towards your forehead.',
      'Straighten your arms without letting your elbows move out.',
    ],
  },
  {
    id: 'dumbbell-lunge', name: 'Dumbbell Lunge', muscle: 'quads', equipment: 'dumbbell',
    cues: [
      'Take a long step forward and keep your chest up.',
      'Lower until your back knee almost touches the floor.',
      'Push through your front heel to stand back up.',
    ],
  },
  {
    id: 'goblet-squat', name: 'Goblet Squat', muscle: 'quads', equipment: 'dumbbell',
    cues: [
      'Hold one dumbbell or kettlebell against your chest.',
      'Sit down between your knees with your back straight.',
      'Push through your whole foot to stand up.',
    ],
  },
  {
    id: 'standing-calf-raise', name: 'Standing Calf Raise', muscle: 'calves', equipment: 'machine',
    cues: [
      'Stand on the edge with your heels hanging off.',
      'Rise as high as you can and pause for a second.',
      'Lower until you feel a stretch in your calves.',
    ],
  },
  {
    id: 'plank', name: 'Plank', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Place your elbows under your shoulders.',
      'Squeeze your glutes and keep your body in one straight line.',
      'Log the seconds you hold as reps.',
    ],
  },
  {
    id: 'crunch', name: 'Crunch', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie on your back with your knees bent and your arms crossed.',
      'Curl your shoulders up while your lower back stays on the floor.',
      'Breathe out as you come up.',
    ],
  },
  {
    id: 'hanging-leg-raise', name: 'Hanging Leg Raise', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Hang still with your arms straight.',
      'Raise your legs until they are level with your hips.',
      "Lower slowly. Don't swing.",
    ],
  },
  {
    id: 'cable-crunch', name: 'Cable Crunch', muscle: 'abs', equipment: 'cable',
    cues: [
      'Kneel in front of a high pulley and hold the rope next to your head.',
      'Curl your ribs towards your hips.',
      'Let your abs do the work, not your arms.',
    ],
  },
  {
    id: 'russian-twist', name: 'Russian Twist', muscle: 'obliques', equipment: 'bodyweight',
    cues: [
      'Lean back a little and keep your back straight.',
      'Turn your shoulders from side to side, not just your arms.',
      'Lift your feet off the floor to make it harder.',
    ],
  },

  // ───────────────────────── Chest ─────────────────────────
  {
    id: 'incline-barbell-bench-press', name: 'Incline Barbell Bench Press', muscle: 'chest', equipment: 'barbell',
    cues: [
      'Set the bench to about 30 degrees.',
      'Lower the bar to your upper chest.',
      'Keep your wrists straight as you press up.',
    ],
  },
  {
    id: 'machine-chest-press', name: 'Machine Chest Press', muscle: 'chest', equipment: 'machine',
    cues: [
      'Set the seat so the handles are level with your mid-chest.',
      'Press forward with your back on the pad.',
      'Return slowly until you feel a light stretch.',
    ],
  },
  {
    id: 'pec-deck', name: 'Pec Deck', muscle: 'chest', equipment: 'machine',
    cues: [
      'Set the seat so your elbows are a little below your shoulders.',
      'Bring your arms together and squeeze your chest.',
      'Open slowly until you feel a light stretch.',
    ],
  },
  {
    id: 'dumbbell-fly', name: 'Dumbbell Fly', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Start with the dumbbells above your chest, palms facing each other.',
      'Open your arms wide with a soft bend in your elbows.',
      'Stop at chest height, then bring them back together.',
    ],
  },
  {
    id: 'decline-barbell-bench-press', name: 'Decline Barbell Bench Press', muscle: 'chest', equipment: 'barbell',
    cues: [
      'Lock your legs in before you lift the bar.',
      'Lower the bar to your lower chest.',
      'Press straight up. Ask someone to spot you on heavy sets.',
    ],
  },
  {
    id: 'decline-dumbbell-press', name: 'Decline Dumbbell Press', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Lock your legs in before you lean back.',
      'Lower the dumbbells to the sides of your lower chest.',
      'Press up until your arms are straight.',
    ],
  },
  {
    id: 'incline-dumbbell-fly', name: 'Incline Dumbbell Fly', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Set the bench to about 30 degrees.',
      'Open your arms wide with a soft bend in your elbows.',
      'Stop when you feel a stretch, then squeeze back up.',
    ],
  },
  {
    id: 'incline-machine-press', name: 'Incline Machine Press', muscle: 'chest', equipment: 'machine',
    cues: [
      'Set the seat so the handles start at your upper chest.',
      'Press up and forward with your back on the pad.',
      'Return slowly.',
    ],
  },
  {
    id: 'decline-machine-press', name: 'Decline Machine Press', muscle: 'chest', equipment: 'machine',
    cues: [
      'Set the seat so the handles are level with your lower chest.',
      'Press forward and down with your back on the pad.',
      'Return slowly and keep your shoulders back.',
    ],
  },
  {
    id: 'smith-machine-bench-press', name: 'Smith Machine Bench Press', muscle: 'chest', equipment: 'smith machine',
    cues: [
      'Place the bench so the bar comes down to your mid-chest.',
      'Unlock the bar and lower it slowly.',
      'Press up, and lock the bar when you finish.',
    ],
  },
  {
    id: 'incline-smith-machine-press', name: 'Incline Smith Machine Press', muscle: 'chest', equipment: 'smith machine',
    cues: [
      'Set the bench to about 30 degrees.',
      'Lower the bar to your upper chest.',
      'Press up, and lock the bar when you finish.',
    ],
  },
  {
    id: 'wide-grip-bench-press', name: 'Wide-Grip Bench Press', muscle: 'chest', equipment: 'barbell',
    cues: [
      'Place your hands clearly wider than your shoulders.',
      'Lower the bar slowly to your mid-chest.',
      'Go lighter than usual. This grip is harder on your shoulders.',
    ],
  },
  {
    id: 'hammer-grip-incline-press', name: 'Incline Hammer-Grip Press', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Hold the dumbbells with your palms facing each other.',
      'Lower them close to your sides.',
      'Press up until your arms are straight.',
    ],
  },
  {
    id: 'one-arm-dumbbell-bench-press', name: 'One-Arm Dumbbell Bench Press', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Place your feet wide so you stay balanced.',
      "Tighten your core and don't let your body roll.",
      'Do all reps on one side, then switch.',
    ],
  },
  {
    id: 'decline-dumbbell-fly', name: 'Decline Dumbbell Fly', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Lock your legs in before you lean back.',
      'Open your arms wide with a soft bend in your elbows.',
      'Bring the dumbbells together above your chest.',
    ],
  },
  {
    id: 'flat-bench-cable-fly', name: 'Flat Bench Cable Fly', muscle: 'chest', equipment: 'cable',
    cues: [
      'Place the bench in the middle between two low pulleys.',
      'Keep a soft bend in your elbows.',
      'Bring the handles together above your chest.',
    ],
  },
  {
    id: 'incline-cable-fly', name: 'Incline Cable Fly', muscle: 'chest', equipment: 'cable',
    cues: [
      'Place an incline bench in the middle between two low pulleys.',
      'Keep a soft bend in your elbows.',
      'Bring the handles together above your upper chest.',
    ],
  },
  {
    id: 'dumbbell-pullover', name: 'Dumbbell Pullover', muscle: 'chest', equipment: 'dumbbell',
    cues: [
      'Hold one dumbbell above your chest with both hands.',
      'Lower it behind your head with your elbows slightly bent.',
      'Pull it back over your chest while your hips stay still.',
    ],
  },
  {
    id: 'barbell-pullover', name: 'Barbell Pullover', muscle: 'chest', equipment: 'barbell',
    cues: [
      'Hold the bar above your chest, hands shoulder-width apart.',
      'Lower it behind your head until you feel a stretch.',
      'Pull it back over your chest.',
    ],
  },
  {
    id: 'incline-push-up', name: 'Incline Push-Up', muscle: 'chest', equipment: 'bodyweight',
    cues: [
      'Put your hands on a bench or a box.',
      'Keep your body in one straight line.',
      'It is easier than a normal push-up, so it is a good place to start.',
    ],
  },
  {
    id: 'decline-push-up', name: 'Decline Push-Up', muscle: 'chest', equipment: 'bodyweight',
    cues: [
      'Put your feet on a bench and your hands on the floor.',
      "Tighten your core so your hips don't drop.",
      'Lower your chest close to the floor, then push up.',
    ],
  },
  {
    id: 'stability-ball-push-up', name: 'Stability Ball Push-Up', muscle: 'chest', equipment: 'other',
    cues: [
      'Rest your feet on the ball.',
      'Tighten your core so the ball stays still.',
      'Lower your chest slowly, then push up.',
    ],
  },
  {
    id: 'band-incline-press', name: 'Band Incline Press', muscle: 'chest', equipment: 'band',
    cues: [
      'Run the band under an incline bench.',
      'Press up until your arms are straight.',
      "Return slowly. Don't let the band snap back.",
    ],
  },
  {
    id: 'band-fly', name: 'Band Fly', muscle: 'chest', equipment: 'band',
    cues: [
      'Fix the band behind you at chest height.',
      'Keep a soft bend in your elbows.',
      'Bring your hands together in front of you and squeeze.',
    ],
  },
  {
    id: 'kettlebell-floor-press', name: 'Kettlebell Floor Press', muscle: 'chest', equipment: 'kettlebell',
    cues: [
      'Lie on the floor with the kettlebells resting against your forearms.',
      'Lower one arm until your elbow touches the floor.',
      'Press it back up, then switch arms.',
    ],
  },

  // ───────────────────────── Back ─────────────────────────
  {
    id: 'chin-up', name: 'Chin-Up', muscle: 'lats', equipment: 'bodyweight',
    cues: [
      'Hang with your palms facing you, hands shoulder-width apart.',
      'Pull your chest up towards the bar.',
      'Lower yourself slowly until your arms are straight.',
    ],
  },
  {
    id: 'assisted-pull-up', name: 'Assisted Pull-Up', muscle: 'lats', equipment: 'machine',
    cues: [
      'Choose enough help to do 8 clean reps.',
      'Pull your elbows down towards your ribs.',
      'Use less help as you get stronger.',
    ],
  },
  {
    id: 'seated-machine-row', name: 'Seated Machine Row', muscle: 'upper back', equipment: 'machine',
    cues: [
      'Set the seat so the handles are level with your lower chest.',
      'Keep your chest on the pad and pull your elbows back.',
      'Squeeze your shoulder blades, then return slowly.',
    ],
  },
  {
    id: 't-bar-row', name: 'T-Bar Row', muscle: 'upper back', equipment: 'machine',
    cues: [
      'Bend at your hips and keep your back flat.',
      'Pull the handles to your chest.',
      'Lower slowly until your arms are straight.',
    ],
  },
  {
    id: 'close-grip-lat-pulldown', name: 'Close-Grip Lat Pulldown', muscle: 'lats', equipment: 'cable',
    cues: [
      'Use the V-shaped handle.',
      'Lean back a little and pull it to your upper chest.',
      'Let it rise slowly until your arms are straight.',
    ],
  },
  {
    id: 'reverse-grip-lat-pulldown', name: 'Reverse-Grip Lat Pulldown', muscle: 'lats', equipment: 'cable',
    cues: [
      'Hold the bar with your palms facing you.',
      'Pull it to your upper chest with your elbows close to your body.',
      'Let it rise slowly until your arms are straight.',
    ],
  },
  {
    id: 'straight-arm-pulldown', name: 'Straight-Arm Pulldown', muscle: 'lats', equipment: 'cable',
    cues: [
      'Stand tall and keep your arms almost straight.',
      'Push the bar down to your thighs using your back.',
      'Let it rise slowly to eye level.',
    ],
  },
  {
    id: 'chest-supported-row', name: 'Chest-Supported Dumbbell Row', muscle: 'upper back', equipment: 'dumbbell',
    cues: [
      'Lie face down on an incline bench with a dumbbell in each hand.',
      'Pull your elbows back and squeeze your shoulder blades.',
      'Keep your chest on the bench.',
    ],
  },
  {
    id: 'inverted-row', name: 'Inverted Row', muscle: 'upper back', equipment: 'bodyweight',
    cues: [
      'Set a bar at about waist height and hang under it.',
      'Keep your body in one straight line and pull your chest to the bar.',
      'Bend your knees to make it easier.',
    ],
  },
  {
    id: 'back-extension', name: 'Back Extension', muscle: 'lower back', equipment: 'bodyweight',
    cues: [
      'Set the pad just below your hips.',
      'Lower your upper body with a flat back.',
      'Rise until your body is straight, not further.',
    ],
  },
  {
    id: 'reverse-grip-barbell-row', name: 'Reverse-Grip Barbell Row', muscle: 'upper back', equipment: 'barbell',
    cues: [
      'Hold the bar with your palms facing forward.',
      'Bend at your hips and keep your back flat.',
      'Pull the bar to your belly, elbows close to your body.',
    ],
  },
  {
    id: 'neutral-grip-pull-up', name: 'Neutral-Grip Pull-Up', muscle: 'lats', equipment: 'bodyweight',
    cues: [
      'Hang with your palms facing each other.',
      'Pull your elbows down towards your ribs.',
      'Lower yourself slowly until your arms are straight.',
    ],
  },
  {
    id: 'wide-grip-pull-up', name: 'Wide-Grip Pull-Up', muscle: 'lats', equipment: 'bodyweight',
    cues: [
      'Place your hands well outside your shoulders.',
      'Pull your chest up towards the bar.',
      "Lower slowly. Don't swing.",
    ],
  },
  {
    id: 'kettlebell-row', name: 'Kettlebell Row', muscle: 'lats', equipment: 'kettlebell',
    cues: [
      'Step one foot back and rest your arm on your front knee.',
      'Pull the kettlebell towards your hip with a flat back.',
      'Lower it slowly without twisting your body.',
    ],
  },
  {
    id: 'renegade-row', name: 'Renegade Row', muscle: 'upper back', equipment: 'kettlebell',
    cues: [
      'Start in a push-up position with your hands on two kettlebells.',
      'Row one up without turning your hips.',
      'Lower it slowly, then switch sides.',
    ],
  },
  {
    id: 'smith-machine-row', name: 'Smith Machine Row', muscle: 'upper back', equipment: 'smith machine',
    cues: [
      'Bend at your hips and keep your back flat.',
      'Pull the bar to your chest with your elbows wide.',
      'Lower it slowly.',
    ],
  },
  {
    id: 'smith-machine-deadlift', name: 'Smith Machine Deadlift', muscle: 'lower back', equipment: 'smith machine',
    cues: [
      'Stand with the bar over the middle of your feet.',
      'Keep your back flat as you push the floor away.',
      'Stand tall, then lower the bar slowly.',
    ],
  },
  {
    id: 'good-morning', name: 'Good Morning', muscle: 'lower back', equipment: 'barbell',
    cues: [
      'Rest the bar on your upper back and bend your knees a little.',
      'Push your hips back and lean forward with a flat back.',
      'Start with a light weight.',
    ],
  },
  {
    id: 'barbell-shrug', name: 'Barbell Shrug', muscle: 'traps', equipment: 'barbell',
    cues: [
      'Hold the bar in front of your thighs with straight arms.',
      'Lift your shoulders straight up towards your ears.',
      "Pause, then lower slowly. Don't roll your shoulders.",
    ],
  },
  {
    id: 'dumbbell-shrug', name: 'Dumbbell Shrug', muscle: 'traps', equipment: 'dumbbell',
    cues: [
      'Let your arms hang straight at your sides.',
      'Lift your shoulders straight up and pause.',
      'Lower slowly.',
    ],
  },
  {
    id: 'cable-shrug', name: 'Cable Shrug', muscle: 'traps', equipment: 'cable',
    cues: [
      'Stand close to a low pulley and hold the bar with straight arms.',
      'Lift your shoulders straight up and pause.',
      'Lower slowly.',
    ],
  },
  {
    id: 'smith-machine-shrug', name: 'Smith Machine Shrug', muscle: 'traps', equipment: 'smith machine',
    cues: [
      'Set the bar at the middle of your thighs.',
      'Lift your shoulders straight up and pause.',
      'Lower slowly with straight arms.',
    ],
  },
  {
    id: 'kettlebell-high-pull', name: 'Kettlebell High Pull', muscle: 'traps', equipment: 'kettlebell',
    cues: [
      'Stand wide with the kettlebell between your feet.',
      'Stand up fast and pull it to your chest, elbows first.',
      'Keep it close to your body.',
    ],
  },
  {
    id: 'superman', name: 'Superman', muscle: 'lower back', equipment: 'bodyweight',
    cues: [
      'Lie face down with your arms stretched out.',
      'Lift your chest and legs a little off the floor.',
      'Hold for two seconds, then lower slowly.',
    ],
  },
  {
    id: 'stability-ball-back-extension', name: 'Stability Ball Back Extension', muscle: 'lower back', equipment: 'other',
    cues: [
      'Lie over the ball with your knees on the floor.',
      'Lift your chest until your back is straight.',
      'Lower slowly.',
    ],
  },

  // ───────────────────────── Legs ─────────────────────────
  {
    id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Rest your back foot on a bench behind you.',
      'Lower straight down until your back knee almost touches the floor.',
      'Start without weight until your balance is good.',
    ],
  },
  {
    id: 'seated-leg-curl', name: 'Seated Leg Curl', muscle: 'hamstrings', equipment: 'machine',
    cues: [
      "Line up your knees with the machine's hinge.",
      'Pull your heels down and back as far as you can.',
      'Return slowly until your legs are almost straight.',
    ],
  },
  {
    id: 'seated-calf-raise', name: 'Seated Calf Raise', muscle: 'calves', equipment: 'machine',
    cues: [
      'Put the balls of your feet on the edge and the pad on your thighs.',
      'Rise as high as you can and pause for a second.',
      'Lower until you feel a stretch in your calves.',
    ],
  },
  {
    id: 'front-squat', name: 'Barbell Front Squat', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Rest the bar on the front of your shoulders, elbows high.',
      'Sit down with your chest up.',
      'Push through your whole foot to stand up.',
    ],
  },
  {
    id: 'machine-hack-squat', name: 'Machine Hack Squat', muscle: 'quads', equipment: 'machine',
    cues: [
      'Place your feet shoulder-width apart on the plate.',
      'Lower slowly with your back flat on the pad.',
      "Push up and don't lock your knees hard.",
    ],
  },
  {
    id: 'smith-machine-squat', name: 'Smith Machine Squat', muscle: 'quads', equipment: 'smith machine',
    cues: [
      'Place your feet slightly in front of the bar.',
      'Sit down until your thighs are level with the floor.',
      'Push up, and lock the bar when you finish.',
    ],
  },
  {
    id: 'dumbbell-squat', name: 'Dumbbell Squat', muscle: 'quads', equipment: 'dumbbell',
    cues: [
      'Hold the dumbbells at your sides.',
      'Sit down until your thighs are level with the floor.',
      'Keep your chest up and your heels down.',
    ],
  },
  {
    id: 'bodyweight-squat', name: 'Bodyweight Squat', muscle: 'quads', equipment: 'bodyweight',
    cues: [
      'Stand with your feet shoulder-width apart.',
      'Sit back and down, as if there is a chair behind you.',
      'Keep your chest up and your heels down.',
    ],
  },
  {
    id: 'dumbbell-romanian-deadlift', name: 'Dumbbell Romanian Deadlift', muscle: 'hamstrings', equipment: 'dumbbell',
    cues: [
      'Keep a soft bend in your knees.',
      'Push your hips back and lower the dumbbells along your legs.',
      'Stop when your hamstrings feel tight, then stand up tall.',
    ],
  },
  {
    id: 'walking-lunge', name: 'Walking Lunge', muscle: 'quads', equipment: 'dumbbell',
    cues: [
      'Step forward and lower your back knee towards the floor.',
      'Push off and step straight into the next lunge.',
      'Count every step as one rep.',
    ],
  },
  {
    id: 'dumbbell-reverse-lunge', name: 'Dumbbell Reverse Lunge', muscle: 'quads', equipment: 'dumbbell',
    cues: [
      'Take a long step back.',
      'Lower until your back knee almost touches the floor.',
      'Push through your front heel to stand back up.',
    ],
  },
  {
    id: 'dumbbell-step-up', name: 'Dumbbell Step-Up', muscle: 'quads', equipment: 'dumbbell',
    cues: [
      'Put your whole foot on the bench.',
      "Push through that foot. Don't push off with the back leg.",
      'Step down slowly.',
    ],
  },
  {
    id: 'glute-bridge', name: 'Glute Bridge', muscle: 'glutes', equipment: 'bodyweight',
    cues: [
      'Lie on your back with your knees bent and your feet flat.',
      'Push through your heels and lift your hips.',
      'Squeeze your glutes at the top for a second.',
    ],
  },
  {
    id: 'cable-glute-kickback', name: 'Cable Glute Kickback', muscle: 'glutes', equipment: 'cable',
    cues: [
      'Fix the cuff around your ankle and hold on to the machine.',
      'Push your leg back without arching your lower back.',
      'Return slowly. Do all reps, then switch sides.',
    ],
  },
  {
    id: 'machine-hip-abduction', name: 'Machine Hip Abduction', muscle: 'outer thighs', equipment: 'machine',
    cues: [
      'Sit with your back on the pad.',
      'Push your knees apart and pause.',
      "Return slowly. Don't let the weight drop.",
    ],
  },
  {
    id: 'machine-hip-adduction', name: 'Machine Hip Adduction', muscle: 'inner thighs', equipment: 'machine',
    cues: [
      'Sit with your back on the pad.',
      'Squeeze your knees together and pause.',
      'Open slowly until you feel a light stretch.',
    ],
  },
  {
    id: 'sumo-deadlift', name: 'Sumo Deadlift', muscle: 'glutes', equipment: 'barbell',
    cues: [
      'Stand wide with your toes turned out.',
      'Hold the bar between your knees with straight arms.',
      'Push the floor away and keep the bar close to your legs.',
    ],
  },
  {
    id: 'barbell-lunge', name: 'Barbell Lunge', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Rest the bar on your upper back.',
      'Take a long step forward and lower your back knee.',
      'Push through your front heel to stand back up.',
    ],
  },
  {
    id: 'barbell-reverse-lunge', name: 'Barbell Reverse Lunge', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Rest the bar on your upper back.',
      'Take a long step back and lower your back knee.',
      'Push through your front heel to stand back up.',
    ],
  },
  {
    id: 'barbell-side-lunge', name: 'Barbell Side Lunge', muscle: 'inner thighs', equipment: 'barbell',
    cues: [
      'Stand wide with the bar on your upper back.',
      'Bend one knee and keep the other leg straight.',
      'Push back to the middle, then switch sides.',
    ],
  },
  {
    id: 'barbell-step-up', name: 'Barbell Step-Up', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Rest the bar on your upper back and put your whole foot on the bench.',
      'Push through that foot to stand up tall.',
      'Step down slowly.',
    ],
  },
  {
    id: 'dumbbell-sumo-squat', name: 'Dumbbell Sumo Squat', muscle: 'inner thighs', equipment: 'dumbbell',
    cues: [
      'Stand wide with your toes turned out.',
      'Hold one dumbbell between your legs and sit straight down.',
      'Squeeze your glutes as you stand up.',
    ],
  },
  {
    id: 'box-squat', name: 'Barbell Box Squat', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Place a bench behind you.',
      "Sit back until you touch it lightly. Don't drop onto it.",
      'Push through your whole foot to stand up.',
    ],
  },
  {
    id: 'wide-stance-squat', name: 'Wide-Stance Barbell Squat', muscle: 'glutes', equipment: 'barbell',
    cues: [
      'Stand wider than your shoulders with your toes turned out.',
      'Push your knees out as you sit down.',
      'Keep your chest up.',
    ],
  },
  {
    id: 'narrow-stance-leg-press', name: 'Narrow-Stance Leg Press', muscle: 'quads', equipment: 'machine',
    cues: [
      'Place your feet close together in the middle of the plate.',
      'Lower slowly while your hips stay on the seat.',
      'Push through your whole foot.',
    ],
  },
  {
    id: 'barbell-hack-squat', name: 'Barbell Hack Squat', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Start with the bar on the floor behind your heels.',
      'Hold it with straight arms and keep your chest up.',
      'Push through your whole foot to stand up.',
    ],
  },
  {
    id: 'overhead-squat', name: 'Overhead Squat', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Hold the bar over your head with a wide grip and straight arms.',
      'Sit down slowly and keep the bar over the middle of your feet.',
      'Start with an empty bar.',
    ],
  },
  {
    id: 'zercher-squat', name: 'Zercher Squat', muscle: 'quads', equipment: 'barbell',
    cues: [
      'Hold the bar in the bend of your elbows.',
      'Sit down with your chest up.',
      'Use a pad if the bar hurts your arms.',
    ],
  },
  {
    id: 'sissy-squat', name: 'Sissy Squat', muscle: 'quads', equipment: 'other',
    cues: [
      'Hold on to something for balance.',
      'Lean back and let your knees move forward.',
      'Only go as low as your knees feel good.',
    ],
  },
  {
    id: 'band-squat', name: 'Band Squat', muscle: 'quads', equipment: 'band',
    cues: [
      'Stand on the band and hold the ends at your shoulders.',
      'Sit down with your chest up.',
      'Stand up against the band.',
    ],
  },
  {
    id: 'kettlebell-front-squat', name: 'Kettlebell Front Squat', muscle: 'quads', equipment: 'kettlebell',
    cues: [
      'Hold the kettlebells at your shoulders, elbows close to your body.',
      'Sit down with your chest up.',
      'Push through your whole foot to stand up.',
    ],
  },
  {
    id: 'one-arm-kettlebell-swing', name: 'One-Arm Kettlebell Swing', muscle: 'glutes', equipment: 'kettlebell',
    cues: [
      'Push your hips back and swing the kettlebell between your legs.',
      'Snap your hips forward. Your arm only guides the weight.',
      'Let it rise to shoulder height, not higher.',
    ],
  },
  {
    id: 'single-leg-romanian-deadlift', name: 'Single-Leg Romanian Deadlift', muscle: 'hamstrings', equipment: 'kettlebell',
    cues: [
      'Stand on one leg with a soft knee.',
      'Lean forward while your other leg moves back.',
      'Keep your hips level and your back flat.',
    ],
  },
  {
    id: 'kettlebell-pistol-squat', name: 'Kettlebell Pistol Squat', muscle: 'quads', equipment: 'kettlebell',
    cues: [
      'Hold the kettlebell at your chest for balance.',
      'Sit down on one leg with the other one straight in front of you.',
      'This one is hard. Hold on to something at first.',
    ],
  },
  {
    id: 'standing-leg-curl', name: 'Standing Leg Curl', muscle: 'hamstrings', equipment: 'machine',
    cues: [
      'Set the pad just above your heel.',
      'Curl one leg up without moving your hips.',
      'Lower slowly. Do all reps, then switch sides.',
    ],
  },
  {
    id: 'cable-hip-adduction', name: 'Cable Hip Adduction', muscle: 'inner thighs', equipment: 'cable',
    cues: [
      'Stand sideways to a low pulley with the cuff on the near ankle.',
      'Pull that leg in towards the other one.',
      'Return slowly and stay tall.',
    ],
  },
  {
    id: 'side-lying-leg-raise', name: 'Side-Lying Leg Raise', muscle: 'outer thighs', equipment: 'bodyweight',
    cues: [
      'Lie on your side with your legs straight.',
      'Raise your top leg without rolling back.',
      'Lower slowly. Do all reps, then switch sides.',
    ],
  },
  {
    id: 'dumbbell-calf-raise', name: 'Dumbbell Calf Raise', muscle: 'calves', equipment: 'dumbbell',
    cues: [
      'Stand on the edge of a step with a dumbbell in one hand.',
      'Rise as high as you can and pause for a second.',
      'Hold on to something with your free hand.',
    ],
  },
  {
    id: 'barbell-calf-raise', name: 'Barbell Calf Raise', muscle: 'calves', equipment: 'barbell',
    cues: [
      'Rest the bar on your upper back and stand on the edge of a plate.',
      'Rise as high as you can and pause for a second.',
      'Lower slowly.',
    ],
  },
  {
    id: 'smith-machine-calf-raise', name: 'Smith Machine Calf Raise', muscle: 'calves', equipment: 'smith machine',
    cues: [
      'Place a step under the bar and stand on it.',
      'Rise as high as you can and pause for a second.',
      'Lower slowly.',
    ],
  },
  {
    id: 'leg-press-calf-raise', name: 'Leg Press Calf Raise', muscle: 'calves', equipment: 'machine',
    cues: [
      'Put the balls of your feet on the lower edge of the plate.',
      'Push with your toes and keep your knees almost straight.',
      'Leave the safety locks closed.',
    ],
  },
  {
    id: 'barbell-seated-calf-raise', name: 'Barbell Seated Calf Raise', muscle: 'calves', equipment: 'barbell',
    cues: [
      'Rest the bar on your thighs with a pad under it.',
      'Rise as high as you can and pause for a second.',
      'Lower until you feel a stretch in your calves.',
    ],
  },
  {
    id: 'band-calf-raise', name: 'Band Calf Raise', muscle: 'calves', equipment: 'band',
    cues: [
      'Stand on the band and hold the ends at your shoulders.',
      'Rise as high as you can and pause for a second.',
      'Lower slowly.',
    ],
  },

  // ───────────────────────── Arms ─────────────────────────
  {
    id: 'cable-curl', name: 'Cable Curl', muscle: 'biceps', equipment: 'cable',
    cues: [
      'Stand one step away from a low pulley.',
      'Curl up without moving your elbows.',
      'Lower slowly until your arms are straight.',
    ],
  },
  {
    id: 'ez-bar-curl', name: 'EZ-Bar Curl', muscle: 'biceps', equipment: 'barbell',
    cues: [
      'Hold the bar on the angled parts. It is easier on your wrists.',
      'Keep your elbows next to your ribs.',
      'Lower slowly until your arms are straight.',
    ],
  },
  {
    id: 'barbell-preacher-curl', name: 'Barbell Preacher Curl', muscle: 'biceps', equipment: 'barbell',
    cues: [
      'Rest your upper arms flat on the pad.',
      'Curl up without lifting your elbows.',
      'Lower slowly. Stop just before your arms are fully straight.',
    ],
  },
  {
    id: 'incline-dumbbell-curl', name: 'Incline Dumbbell Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Lean back on a bench set to about 45 degrees.',
      'Let your arms hang straight down.',
      'Curl up without moving your elbows forward.',
    ],
  },
  {
    id: 'concentration-curl', name: 'Concentration Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Rest your elbow against the inside of your thigh.',
      'Curl up slowly and squeeze at the top.',
      'Do all reps, then switch arms.',
    ],
  },
  {
    id: 'rope-pushdown', name: 'Rope Triceps Pushdown', muscle: 'triceps', equipment: 'cable',
    cues: [
      'Keep your elbows close to your sides.',
      'Push down and pull the ends of the rope apart.',
      'Let the rope rise slowly to chest height.',
    ],
  },
  {
    id: 'overhead-dumbbell-triceps-extension', name: 'Overhead Dumbbell Triceps Extension', muscle: 'triceps', equipment: 'dumbbell',
    cues: [
      'Hold one dumbbell over your head with both hands.',
      'Lower it behind your head with your elbows pointing up.',
      'Straighten your arms without arching your back.',
    ],
  },
  {
    id: 'close-grip-bench-press', name: 'Close-Grip Bench Press', muscle: 'triceps', equipment: 'barbell',
    cues: [
      'Place your hands about shoulder-width apart.',
      'Lower the bar to your lower chest, elbows close to your body.',
      'Press up until your arms are straight.',
    ],
  },
  {
    id: 'triceps-dip', name: 'Triceps Dip', muscle: 'triceps', equipment: 'bodyweight',
    cues: [
      'Stay upright with your elbows pointing back.',
      'Lower until your elbows are at about 90 degrees.',
      'Push up until your arms are straight.',
    ],
  },
  {
    id: 'bench-dip', name: 'Bench Dip', muscle: 'triceps', equipment: 'bodyweight',
    cues: [
      'Put your hands on a bench behind you.',
      'Lower until your elbows are at about 90 degrees.',
      'Bend your knees to make it easier.',
    ],
  },
  {
    id: 'triceps-kickback', name: 'Triceps Kickback', muscle: 'triceps', equipment: 'dumbbell',
    cues: [
      'Lean forward with your upper arm level with your back.',
      'Straighten your arm behind you and squeeze.',
      'Only your forearm moves.',
    ],
  },
  {
    id: 'overhead-cable-triceps-extension', name: 'Overhead Cable Triceps Extension', muscle: 'triceps', equipment: 'cable',
    cues: [
      'Stand with your back to the machine, rope behind your head.',
      'Straighten your arms above your head.',
      'Return slowly until you feel a stretch.',
    ],
  },
  {
    id: 'machine-biceps-curl', name: 'Machine Biceps Curl', muscle: 'biceps', equipment: 'machine',
    cues: [
      "Line up your elbows with the machine's hinge.",
      'Curl up and squeeze.',
      'Lower slowly until your arms are almost straight.',
    ],
  },
  {
    id: 'machine-triceps-extension', name: 'Machine Triceps Extension', muscle: 'triceps', equipment: 'machine',
    cues: [
      "Line up your elbows with the machine's hinge.",
      'Straighten your arms and pause.',
      'Return slowly.',
    ],
  },
  {
    id: 'machine-dip', name: 'Machine Dip', muscle: 'triceps', equipment: 'machine',
    cues: [
      'Set the seat so the handles are level with your elbows.',
      'Push down until your arms are straight.',
      'Return slowly and keep your shoulders down.',
    ],
  },
  {
    id: 'alternating-dumbbell-curl', name: 'Alternating Dumbbell Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Curl one arm at a time.',
      'Turn your palm up as you lift.',
      'Lower one arm fully before you lift the other.',
    ],
  },
  {
    id: 'seated-dumbbell-curl', name: 'Seated Dumbbell Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      "Sit tall, so you can't swing your body.",
      'Curl up without moving your elbows.',
      'Lower slowly, all the way down.',
    ],
  },
  {
    id: 'rope-hammer-curl', name: 'Cable Rope Hammer Curl', muscle: 'biceps', equipment: 'cable',
    cues: [
      'Fix a rope to a low pulley, palms facing each other.',
      'Curl up without moving your elbows.',
      'Lower slowly.',
    ],
  },
  {
    id: 'one-arm-cable-curl', name: 'One-Arm Cable Curl', muscle: 'biceps', equipment: 'cable',
    cues: [
      'Stand tall next to a low pulley.',
      'Curl up without moving your elbow.',
      'Do all reps, then switch arms.',
    ],
  },
  {
    id: 'overhead-cable-curl', name: 'Overhead Cable Curl', muscle: 'biceps', equipment: 'cable',
    cues: [
      'Stand between two high pulleys, arms out to the sides.',
      'Curl your hands towards your ears.',
      'Your upper arms stay level with the floor.',
    ],
  },
  {
    id: 'dumbbell-preacher-curl', name: 'Dumbbell Preacher Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Rest your upper arms flat on the pad.',
      'Curl up without lifting your elbows.',
      'Lower slowly. Stop just before your arms are fully straight.',
    ],
  },
  {
    id: 'machine-preacher-curl', name: 'Machine Preacher Curl', muscle: 'biceps', equipment: 'machine',
    cues: [
      'Set the seat so your upper arms rest flat on the pad.',
      'Curl up and squeeze.',
      'Lower slowly.',
    ],
  },
  {
    id: 'cable-preacher-curl', name: 'Cable Preacher Curl', muscle: 'biceps', equipment: 'cable',
    cues: [
      'Place the preacher bench in front of a low pulley.',
      'Rest your upper arms flat on the pad.',
      'Curl up, then lower slowly.',
    ],
  },
  {
    id: 'spider-curl', name: 'Spider Curl', muscle: 'biceps', equipment: 'barbell',
    cues: [
      'Lean your chest on the pad and let your arms hang straight down.',
      'Curl up without moving your elbows.',
      'Lower slowly.',
    ],
  },
  {
    id: 'chest-supported-curl', name: 'Chest-Supported Dumbbell Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Lie face down on an incline bench.',
      'Let your arms hang, then curl up without swinging.',
      'Lower slowly.',
    ],
  },
  {
    id: 'cross-body-hammer-curl', name: 'Cross-Body Hammer Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Curl the dumbbell up towards your other shoulder.',
      'Keep your palm facing your body.',
      'Lower slowly, then switch arms.',
    ],
  },
  {
    id: 'drag-curl', name: 'Drag Curl', muscle: 'biceps', equipment: 'barbell',
    cues: [
      'Slide the bar up along your body.',
      'Pull your elbows back as you lift.',
      'Lower it slowly along the same line.',
    ],
  },
  {
    id: 'close-grip-barbell-curl', name: 'Close-Grip Barbell Curl', muscle: 'biceps', equipment: 'barbell',
    cues: [
      'Hold the bar with your hands close together.',
      'Keep your elbows next to your ribs.',
      'Lower slowly.',
    ],
  },
  {
    id: 'wide-grip-barbell-curl', name: 'Wide-Grip Barbell Curl', muscle: 'biceps', equipment: 'barbell',
    cues: [
      'Hold the bar with your hands wider than your shoulders.',
      'Curl up without leaning back.',
      'Lower slowly.',
    ],
  },
  {
    id: 'zottman-curl', name: 'Zottman Curl', muscle: 'biceps', equipment: 'dumbbell',
    cues: [
      'Curl up with your palms facing up.',
      'Turn your palms down at the top.',
      'Lower slowly. That part trains your forearms.',
    ],
  },
  {
    id: 'band-curl', name: 'Band Curl', muscle: 'biceps', equipment: 'band',
    cues: [
      'Stand on the band and hold the ends.',
      'Curl up without moving your elbows.',
      "Lower slowly. Don't let the band pull you down.",
    ],
  },
  {
    id: 'v-bar-pushdown', name: 'V-Bar Pushdown', muscle: 'triceps', equipment: 'cable',
    cues: [
      'Use the V-shaped bar. It is easier on your wrists.',
      'Keep your elbows close to your sides.',
      'Push down until your arms are straight.',
    ],
  },
  {
    id: 'reverse-grip-pushdown', name: 'Reverse-Grip Pushdown', muscle: 'triceps', equipment: 'cable',
    cues: [
      'Hold the bar with your palms facing up.',
      'Keep your elbows close to your sides.',
      'Push down until your arms are straight.',
    ],
  },
  {
    id: 'one-arm-cable-pushdown', name: 'One-Arm Cable Pushdown', muscle: 'triceps', equipment: 'cable',
    cues: [
      'Keep your elbow close to your side.',
      'Push down until your arm is straight.',
      'Do all reps, then switch arms.',
    ],
  },
  {
    id: 'lying-dumbbell-triceps-extension', name: 'Lying Dumbbell Triceps Extension', muscle: 'triceps', equipment: 'dumbbell',
    cues: [
      'Hold two dumbbells above your chest, palms facing each other.',
      'Bend only your elbows and lower the weights next to your head.',
      'Straighten your arms again.',
    ],
  },
  {
    id: 'one-arm-overhead-triceps-extension', name: 'One-Arm Overhead Triceps Extension', muscle: 'triceps', equipment: 'dumbbell',
    cues: [
      'Point your elbow at the ceiling.',
      'Lower the dumbbell behind your head.',
      'Do all reps, then switch arms.',
    ],
  },
  {
    id: 'overhead-barbell-triceps-extension', name: 'Overhead Barbell Triceps Extension', muscle: 'triceps', equipment: 'barbell',
    cues: [
      'Hold the bar over your head, hands close together.',
      'Lower it behind your head with your elbows pointing up.',
      'Straighten your arms without arching your back.',
    ],
  },
  {
    id: 'incline-dumbbell-triceps-extension', name: 'Incline Dumbbell Triceps Extension', muscle: 'triceps', equipment: 'dumbbell',
    cues: [
      'Lean back on an incline bench, arms straight up.',
      'Bend only your elbows and lower the weights next to your head.',
      'Straighten your arms again.',
    ],
  },
  {
    id: 'smith-machine-close-grip-press', name: 'Smith Machine Close-Grip Press', muscle: 'triceps', equipment: 'smith machine',
    cues: [
      'Place your hands about shoulder-width apart.',
      'Lower the bar to your lower chest, elbows close to your body.',
      'Press up, and lock the bar when you finish.',
    ],
  },
  {
    id: 'close-grip-push-up', name: 'Close-Grip Push-Up', muscle: 'triceps', equipment: 'bodyweight',
    cues: [
      'Place your hands close together under your chest.',
      'Keep your elbows close to your body.',
      'Do it on your knees to make it easier.',
    ],
  },
  {
    id: 'jm-press', name: 'JM Press', muscle: 'triceps', equipment: 'barbell',
    cues: [
      'Start like a close-grip bench press.',
      'Lower the bar towards your upper chest and let your elbows bend.',
      'Start light. This one takes practice.',
    ],
  },
  {
    id: 'tate-press', name: 'Tate Press', muscle: 'triceps', equipment: 'dumbbell',
    cues: [
      'Hold the dumbbells above your chest, elbows pointing out.',
      'Lower them to the middle of your chest.',
      'Straighten your arms again.',
    ],
  },
  {
    id: 'reverse-barbell-curl', name: 'Reverse Barbell Curl', muscle: 'forearms', equipment: 'barbell',
    cues: [
      'Hold the bar with your palms facing down.',
      'Curl up with straight wrists.',
      'Go lighter than on a normal curl.',
    ],
  },
  {
    id: 'reverse-dumbbell-curl', name: 'Reverse Dumbbell Curl', muscle: 'forearms', equipment: 'dumbbell',
    cues: [
      'Hold the dumbbells with your palms facing down.',
      'Curl up with straight wrists.',
      'Lower slowly.',
    ],
  },
  {
    id: 'wrist-roller', name: 'Wrist Roller', muscle: 'forearms', equipment: 'other',
    cues: [
      'Hold the bar in front of you with straight arms.',
      'Roll the weight up by turning your wrists.',
      'Roll it down slowly too.',
    ],
  },

  // ───────────────────────── Shoulders ─────────────────────────
  {
    id: 'machine-shoulder-press', name: 'Machine Shoulder Press', muscle: 'shoulders', equipment: 'machine',
    cues: [
      'Set the seat so the handles start at shoulder height.',
      'Press up with your back on the pad.',
      'Return slowly.',
    ],
  },
  {
    id: 'arnold-press', name: 'Arnold Press', muscle: 'shoulders', equipment: 'dumbbell',
    cues: [
      'Start with the dumbbells in front of you, palms facing you.',
      'Turn your palms forward as you press up.',
      'Turn them back on the way down.',
    ],
  },
  {
    id: 'seated-barbell-shoulder-press', name: 'Seated Barbell Shoulder Press', muscle: 'shoulders', equipment: 'barbell',
    cues: [
      'Sit tall with your back against the bench.',
      'Lower the bar to your collarbone.',
      'Press straight up without arching your back.',
    ],
  },
  {
    id: 'cable-lateral-raise', name: 'Cable Lateral Raise', muscle: 'shoulders', equipment: 'cable',
    cues: [
      'Stand sideways to a low pulley and hold it with the far hand.',
      'Raise your arm out to the side until it reaches shoulder height.',
      'Lower slowly. Do all reps, then switch sides.',
    ],
  },
  {
    id: 'dumbbell-front-raise', name: 'Dumbbell Front Raise', muscle: 'shoulders', equipment: 'dumbbell',
    cues: [
      'Raise one arm in front of you to shoulder height.',
      "Keep your body still. Don't swing.",
      'Lower slowly, then switch arms.',
    ],
  },
  {
    id: 'bent-over-reverse-fly', name: 'Bent-Over Reverse Fly', muscle: 'rear shoulders', equipment: 'dumbbell',
    cues: [
      'Bend at your hips until your back is almost level.',
      'Open your arms out to the sides with soft elbows.',
      'Rest your forehead on a bench if your lower back gets tired.',
    ],
  },
  {
    id: 'reverse-pec-deck', name: 'Reverse Pec Deck', muscle: 'rear shoulders', equipment: 'machine',
    cues: [
      'Sit facing the pad, handles at shoulder height.',
      'Open your arms with soft elbows.',
      'Return slowly.',
    ],
  },
  {
    id: 'chest-supported-reverse-fly', name: 'Chest-Supported Reverse Fly', muscle: 'rear shoulders', equipment: 'dumbbell',
    cues: [
      'Lie face down on a bench with a dumbbell in each hand.',
      'Open your arms out to the sides with soft elbows.',
      'Lower slowly. A light weight is enough.',
    ],
  },
  {
    id: 'barbell-upright-row', name: 'Barbell Upright Row', muscle: 'shoulders', equipment: 'barbell',
    cues: [
      'Hold the bar with your hands about shoulder-width apart.',
      'Pull it up along your body, elbows first.',
      'Stop at chest height to be kind to your shoulders.',
    ],
  },
  {
    id: 'dumbbell-upright-row', name: 'Dumbbell Upright Row', muscle: 'shoulders', equipment: 'dumbbell',
    cues: [
      'Hold the dumbbells in front of your thighs.',
      'Pull them up along your body, elbows first.',
      'Stop at chest height, then lower slowly.',
    ],
  },
  {
    id: 'cable-upright-row', name: 'Cable Upright Row', muscle: 'shoulders', equipment: 'cable',
    cues: [
      'Stand close to a low pulley.',
      'Pull the bar up along your body, elbows first.',
      'Stop at chest height, then lower slowly.',
    ],
  },
  {
    id: 'one-arm-dumbbell-shoulder-press', name: 'One-Arm Dumbbell Shoulder Press', muscle: 'shoulders', equipment: 'dumbbell',
    cues: [
      'Stand tall with one dumbbell at your shoulder.',
      'Press up without leaning to the side.',
      'Do all reps, then switch arms.',
    ],
  },
  {
    id: 'one-arm-kettlebell-press', name: 'One-Arm Kettlebell Press', muscle: 'shoulders', equipment: 'kettlebell',
    cues: [
      'Start with the kettlebell resting against your forearm.',
      'Press up with a straight wrist.',
      'Do all reps, then switch arms.',
    ],
  },
  {
    id: 'smith-machine-shoulder-press', name: 'Smith Machine Shoulder Press', muscle: 'shoulders', equipment: 'smith machine',
    cues: [
      'Place the bench so the bar comes down in front of your face.',
      'Lower the bar to your collarbone.',
      'Press up, and lock the bar when you finish.',
    ],
  },
  {
    id: 'barbell-front-raise', name: 'Barbell Front Raise', muscle: 'shoulders', equipment: 'barbell',
    cues: [
      'Hold the bar in front of your thighs.',
      'Raise it to shoulder height with almost straight arms.',
      'Lower slowly. Start light.',
    ],
  },
  {
    id: 'cable-front-raise', name: 'Cable Front Raise', muscle: 'shoulders', equipment: 'cable',
    cues: [
      'Stand with your back to a low pulley.',
      'Raise your arm in front of you to shoulder height.',
      'Lower slowly. Do all reps, then switch arms.',
    ],
  },
  {
    id: 'cable-reverse-fly', name: 'Cable Reverse Fly', muscle: 'rear shoulders', equipment: 'cable',
    cues: [
      'Bend at your hips next to a low pulley.',
      'Raise your arm out to the side with a soft elbow.',
      'Lower slowly. Do all reps, then switch arms.',
    ],
  },
  {
    id: 'seated-cable-reverse-fly', name: 'Seated Cable Reverse Fly', muscle: 'rear shoulders', equipment: 'cable',
    cues: [
      'Sit between two low pulleys and lean forward.',
      'Cross the cables: left handle in your right hand, right handle in your left.',
      'Open your arms out to the sides, then return slowly.',
    ],
  },
  {
    id: 'band-reverse-fly', name: 'Band Reverse Fly', muscle: 'rear shoulders', equipment: 'band',
    cues: [
      'Fix the band in front of you at shoulder height.',
      'Open your arms out to the sides with soft elbows.',
      'Squeeze your shoulder blades, then return slowly.',
    ],
  },
  {
    id: 'band-upright-row', name: 'Band Upright Row', muscle: 'shoulders', equipment: 'band',
    cues: [
      'Stand on the band and hold the ends in front of you.',
      'Pull up along your body, elbows first.',
      'Stop at chest height, then lower slowly.',
    ],
  },
  {
    id: 'cable-internal-rotation', name: 'Cable Internal Rotation', muscle: 'rotator cuff', equipment: 'cable',
    cues: [
      'Keep your elbow at your side, bent to 90 degrees.',
      'Turn your forearm in towards your belly.',
      'Use a light weight and move slowly.',
    ],
  },
  {
    id: 'side-lying-external-rotation', name: 'Side-Lying External Rotation', muscle: 'rotator cuff', equipment: 'dumbbell',
    cues: [
      'Lie on your side with your top elbow bent to 90 degrees.',
      'Turn your forearm up while your elbow stays on your side.',
      'Use a light weight and move slowly.',
    ],
  },
  {
    id: 'handstand-push-up', name: 'Handstand Push-Up', muscle: 'shoulders', equipment: 'bodyweight',
    cues: [
      'Use a wall for balance.',
      'Lower slowly until your head is close to the floor.',
      'Only try this once you can do heavy shoulder presses.',
    ],
  },

  // ───────────────────────── Core ─────────────────────────
  {
    id: 'sit-up', name: 'Sit-Up', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie on your back with your knees bent and your feet flat.',
      'Roll up slowly without pulling on your neck.',
      'Lower one part of your back at a time.',
    ],
  },
  {
    id: 'reverse-crunch', name: 'Reverse Crunch', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie on your back with your knees bent.',
      'Pull your knees to your chest and lift your hips a little.',
      'Lower slowly.',
    ],
  },
  {
    id: 'lying-leg-raise', name: 'Lying Leg Raise', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie flat and press your lower back into the floor.',
      'Raise your legs until they point at the ceiling.',
      'Lower slowly. Stop before your back lifts off the floor.',
    ],
  },
  {
    id: 'bicycle-crunch', name: 'Bicycle Crunch', muscle: 'obliques', equipment: 'bodyweight',
    cues: [
      'Bring one elbow and the opposite knee together.',
      'Stretch the other leg out.',
      'Go slowly. Speed makes it easier, not better.',
    ],
  },
  {
    id: 'side-plank', name: 'Side Plank', muscle: 'obliques', equipment: 'bodyweight',
    cues: [
      'Place your elbow under your shoulder.',
      'Lift your hips and keep your body in one straight line.',
      'Log the seconds you hold on each side as reps.',
    ],
  },
  {
    id: 'ab-wheel-rollout', name: 'Ab Wheel Rollout', muscle: 'abs', equipment: 'other',
    cues: [
      'Start on your knees with your arms straight.',
      "Roll forward only as far as your back doesn't sag.",
      'Pull back with your abs.',
    ],
  },
  {
    id: 'mountain-climber', name: 'Mountain Climber', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Start in a push-up position.',
      'Pull one knee to your chest, then switch legs quickly.',
      'Keep your hips low.',
    ],
  },
  {
    id: 'dead-bug', name: 'Dead Bug', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie on your back with your arms up and your knees bent.',
      'Lower one arm and the opposite leg slowly.',
      'Your lower back stays on the floor.',
    ],
  },
  {
    id: 'hanging-knee-raise', name: 'Hanging Knee Raise', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Hang still with your arms straight.',
      'Pull your knees up towards your chest.',
      "Lower slowly. Don't swing.",
    ],
  },
  {
    id: 'cable-woodchop', name: 'Cable Woodchop', muscle: 'obliques', equipment: 'cable',
    cues: [
      'Stand sideways to a high pulley with your arms straight.',
      'Pull down across your body to your opposite hip.',
      'Turn from your waist, not just your arms.',
    ],
  },
  {
    id: 'decline-crunch', name: 'Decline Crunch', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lock your legs in and lie back.',
      'Curl up until your shoulders are off the bench.',
      'Lower slowly.',
    ],
  },
  {
    id: 'cross-body-crunch', name: 'Cross-Body Crunch', muscle: 'obliques', equipment: 'bodyweight',
    cues: [
      'Lie on your back with your hands at your ears.',
      'Bring one elbow to the opposite knee.',
      'Lower slowly, then switch sides.',
    ],
  },
  {
    id: 'flutter-kick', name: 'Flutter Kick', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lean back on your hands or lie flat.',
      'Move your legs up and down in small, fast kicks.',
      'Keep your lower back flat.',
    ],
  },
  {
    id: 'v-up', name: 'V-Up', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie flat with your arms and legs straight.',
      'Lift both at the same time until your body makes a V.',
      'Lower slowly.',
    ],
  },
  {
    id: 'toe-touch', name: 'Toe Touch', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie on your back with your legs straight up.',
      'Reach for your toes and lift your shoulders off the floor.',
      'Lower slowly.',
    ],
  },
  {
    id: 'dumbbell-russian-twist', name: 'Dumbbell Russian Twist', muscle: 'obliques', equipment: 'dumbbell',
    cues: [
      'Hold one dumbbell with both hands and lean back a little.',
      'Turn your shoulders from side to side.',
      'Keep your back straight.',
    ],
  },
  {
    id: 'dumbbell-side-bend', name: 'Dumbbell Side Bend', muscle: 'obliques', equipment: 'dumbbell',
    cues: [
      'Hold one dumbbell at your side.',
      'Bend slowly towards it, then stand tall again.',
      'Do all reps, then switch sides.',
    ],
  },
  {
    id: 'barbell-side-bend', name: 'Barbell Side Bend', muscle: 'obliques', equipment: 'barbell',
    cues: [
      'Rest a light bar on your upper back.',
      'Bend slowly from side to side.',
      'Keep your hips still.',
    ],
  },
  {
    id: 'decline-oblique-crunch', name: 'Decline Oblique Crunch', muscle: 'obliques', equipment: 'bodyweight',
    cues: [
      'Lock your legs in and lie back.',
      'Curl up and turn one elbow to the opposite knee.',
      'Lower slowly, then switch sides.',
    ],
  },
  {
    id: 'decline-reverse-crunch', name: 'Decline Reverse Crunch', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Lie on a decline bench and hold on behind your head.',
      'Pull your knees to your chest and lift your hips.',
      'Lower slowly.',
    ],
  },
  {
    id: 'stability-ball-crunch', name: 'Stability Ball Crunch', muscle: 'abs', equipment: 'other',
    cues: [
      'Lie with your lower back on the ball, feet flat on the floor.',
      'Curl your shoulders up.',
      'Lower slowly until you feel a stretch.',
    ],
  },
  {
    id: 'stability-ball-knee-tuck', name: 'Stability Ball Knee Tuck', muscle: 'abs', equipment: 'other',
    cues: [
      'Start in a push-up position with your shins on the ball.',
      'Pull your knees towards your chest.',
      'Roll back slowly without dropping your hips.',
    ],
  },
  {
    id: 'bench-knee-tuck', name: 'Bench Knee Tuck', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Sit on the edge of a bench and lean back a little.',
      'Pull your knees to your chest.',
      "Stretch your legs out again, but don't touch the floor.",
    ],
  },
  {
    id: 'barbell-rollout', name: 'Barbell Rollout', muscle: 'abs', equipment: 'barbell',
    cues: [
      'Kneel with your hands on a loaded bar.',
      "Roll forward only as far as your back doesn't sag.",
      'Pull back with your abs.',
    ],
  },
  {
    id: 'toes-to-bar', name: 'Toes-to-Bar', muscle: 'abs', equipment: 'bodyweight',
    cues: [
      'Hang still with your arms straight.',
      'Lift your legs until your toes touch the bar.',
      "Lower slowly. Don't swing.",
    ],
  },
];
