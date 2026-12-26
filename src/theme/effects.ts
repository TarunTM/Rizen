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

  /** Behind your initials, where Figma has a photo */
  avatar: 'linear-gradient(135deg, #C8FF3D, #4DA3FF)',
  // The six tiles on "Add Exercises" in Figma. In the app each colour stands for a muscle group.
  tileLime: tile('#C8FF3D', '#4DA3FF'),
  tileOrange: tile('#FF6B35', '#FFC93C'),
  tilePurple: tile('#7C3AED', '#4DA3FF'),
  tileBlue: tile('#4DA3FF', '#C8FF3D'),
  tilePink: tile('#FF4D6D', '#7C3AED'),
  tileYellow: tile('#FFC93C', '#FF6B35'),
} as const;

export type GradientToken = keyof typeof gradients;

/**
 * Rings and icons of the badges, from top to bottom. The first four are measured from the badges in
 * Figma, the others follow the same recipe with our own flame, amber and purple.
 */
export const badgeTones = {
  silver: ['#F8F8F9', '#A9B3C0', '#676D75'],
  green: ['#F0FBE5', '#79E686', '#429D56'],
  lime: ['#F8FDE1', '#96EF4A', '#5DAF3C'],
  blue: ['#DAF4F9', '#3A9FF3', '#235086'],
  flame: ['#FFEDE4', '#FF6B35', '#A33D17'],
  amber: ['#FFF4DB', '#E0A22A', '#8A6116'],
  purple: ['#EFEBFF', '#7C5CFF', '#45309E'],
} as const;

export type BadgeTone = keyof typeof badgeTones;
