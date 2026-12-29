/** Soft lime light under the main button */
export const glow = {
  button: '0px 6px 20px rgba(200, 255, 61, 0.16)',
} as const;

/** A diagonal gradient with a dark layer on top, so white drawings stay readable. */
const tile = (from: string, to: string) =>
  `linear-gradient(rgba(11, 15, 26, 0.3), rgba(11, 15, 26, 0.3)), linear-gradient(135deg, ${from} 14%, ${to} 86%)`;

export const shadow = {
  /** Buttons that float above the page */
  floating: '0px 8px 24px rgba(0, 0, 0, 0.6)',
  /** Under the Record sheet, onto the page behind it */
  sheet: '0px -14px 52px rgba(0, 0, 0, 0.72)',
} as const;

export const gradients = {
  currentPlan: 'linear-gradient(180deg, #1B2335, #121726)',
  /** The workout you do next, on Record and Home */
  workout: 'linear-gradient(180deg, #28324A, #10141F)',

  // The leaderboard. Every column fades into the page at the bottom.
  sky: 'linear-gradient(180deg, #0B0F1A 0%, #131A31 58%, #0B0F1A 100%)',
  ground:
    'linear-gradient(180deg, rgba(11, 15, 26, 0) 0%, rgba(11, 15, 26, 0.24) 32%, rgba(11, 15, 26, 0.78) 68%, #0B0F1A 96%)',
  columnYou: 'linear-gradient(180deg, #A9B8F5, #7C8DDB)',
  columnFirst: 'linear-gradient(180deg, #E0A22A, #A87212)',
  columnOther: 'linear-gradient(180deg, #2C3654, #1D2540)',

  /** Behind your initials, where Figma has a photo */
  avatar: 'linear-gradient(135deg, #E3E8FA, #8494D8)',
  // The tiles on "Add Exercises" in Figma, without their lime. Each colour stands for a muscle group.
  tileTeal: tile('#2FD3B5', '#3B82F6'),
  tileOrange: tile('#FF6B35', '#FFC93C'),
  tilePurple: tile('#7C3AED', '#4DA3FF'),
  tileBlue: tile('#5CC8FF', '#2B4FC7'),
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
  dawn: ['#F1F4FF', '#A9B8F5', '#5566B8'],
  blue: ['#DAF4F9', '#3A9FF3', '#235086'],
  flame: ['#FFEDE4', '#FF6B35', '#A33D17'],
  amber: ['#FFF4DB', '#E0A22A', '#8A6116'],
  purple: ['#EFEBFF', '#7C5CFF', '#45309E'],
} as const;

export type BadgeTone = keyof typeof badgeTones;
