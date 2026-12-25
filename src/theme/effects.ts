/** Soft lime light under buttons, from the final Figma screens. */
export const glow = {
  button: '0px 6px 20px rgba(200, 255, 61, 0.25)',
  /** Buttons that float above the page */
  floating: '0px 8px 20px rgba(200, 255, 61, 0.35)',
} as const;

/** A diagonal gradient with a dark layer on top, so white drawings stay readable. */
const tile = (from: string, to: string) =>
  `linear-gradient(rgba(11, 15, 26, 0.3), rgba(11, 15, 26, 0.3)), linear-gradient(135deg, ${from} 14%, ${to} 86%)`;

/** Dark shadow under the Record sheet, onto the page behind it. */
export const shadow = {
  sheet: '0px -14px 52px rgba(0, 0, 0, 0.72)',
} as const;

export const gradients = {
  currentPlan: 'linear-gradient(180deg, #1B2335, #121726)',
  /** The workout you do next, on Record and Home */
  workout: 'linear-gradient(180deg, #28324A, #10141F)',

  // The six tiles on "Add Exercises" in Figma. In the app each colour stands for a muscle group.
  tileLime: tile('#C8FF3D', '#4DA3FF'),
  tileOrange: tile('#FF6B35', '#FFC93C'),
  tilePurple: tile('#7C3AED', '#4DA3FF'),
  tileBlue: tile('#4DA3FF', '#C8FF3D'),
  tilePink: tile('#FF4D6D', '#7C3AED'),
  tileYellow: tile('#FFC93C', '#FF6B35'),
} as const;

export type GradientToken = keyof typeof gradients;
