import { radius } from './spacing';

/** A diagonal gradient with a dark layer on top, so white drawings stay readable. */
const tile = (from: string, to: string) =>
  `linear-gradient(rgba(12, 13, 12, 0.3), rgba(12, 13, 12, 0.3)), linear-gradient(135deg, ${from} 14%, ${to} 86%)`;

/** White that gets fainter towards the bottom, a thin light line, and a soft shine on the edge */
const GLASS = 'linear-gradient(180deg, rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.03))';
const GLASS_LINE = 'rgba(255, 255, 255, 0.13)';
const SHINE = 'inset 0px 1px 6px rgba(255, 255, 255, 0.1)';

/**
 * Glass for cards and buttons: spread one of these into a style. There is only the black page
 * behind them, so they don't need a real blur. That one is only in the navigation, because it
 * costs the phone work on every frame.
 */
export const glass = {
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: GLASS_LINE,
    backgroundImage: GLASS,
    boxShadow: SHINE,
  },
  /** One of many in a long list: without the shine, so scrolling stays smooth */
  row: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: GLASS_LINE,
    backgroundImage: GLASS,
  },
  /** Round buttons and pills */
  round: {
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: GLASS_LINE,
    backgroundImage: GLASS,
  },
} as const;

/** The glass of the navigation. It floats above the page, which shines through, out of focus. */
export const floatingGlass = {
  /** How dark `expo-blur` makes what is behind it (about half), and how soft */
  blur: { tint: 'dark', intensity: 72, blurReductionFactor: 4 },
  /** Instead of the blur, on Android 11 and older, and above the Record sheet */
  solid: 'rgba(24, 25, 23, 0.96)',
  shade: 'linear-gradient(180deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.05))',
  line: 'rgba(255, 255, 255, 0.18)',
  /** Behind the icon of the open page */
  open: 'rgba(255, 255, 255, 0.07)',
} as const;

export const shadow = {
  /** Buttons that float above the page */
  floating: '0px 8px 24px rgba(0, 0, 0, 0.6)',
  /** Under the Record sheet, onto the page behind it */
  sheet: '0px -14px 52px rgba(0, 0, 0, 0.72)',
  /** Under the navigation */
  navigation: '0px 8px 24px rgba(0, 0, 0, 0.4)',
} as const;

export const gradients = {
  /** The page fades out below the navigation. */
  fade: 'linear-gradient(180deg, rgba(12, 13, 12, 0) 0%, rgba(12, 13, 12, 0.88) 50%, #0C0D0C 100%)',
  /** The neon light under the open page. Its size and place are in TabBar.tsx. */
  neonLight:
    'radial-gradient(closest-side, #D6FF6E 0%, rgba(200, 255, 61, 0.95) 22%, rgba(200, 255, 61, 0.6) 42%, rgba(200, 255, 61, 0.26) 62%, rgba(200, 255, 61, 0.07) 82%, rgba(200, 255, 61, 0) 100%)',

  // The leaderboard. Every column fades into the page at the bottom.
  sky: 'linear-gradient(180deg, #0C0D0C 0%, #1A1B19 58%, #0C0D0C 100%)',
  ground:
    'linear-gradient(180deg, rgba(12, 13, 12, 0) 0%, rgba(12, 13, 12, 0.24) 32%, rgba(12, 13, 12, 0.78) 68%, #0C0D0C 96%)',
  columnYou: 'linear-gradient(180deg, #F2F3EF, #9A9D95)',
  columnFirst: 'linear-gradient(180deg, #E0A22A, #A87212)',
  columnOther: 'linear-gradient(180deg, #383A37, #242523)',

  /** Behind your initials */
  avatar: 'linear-gradient(135deg, #F2F3EF, #9A9D95)',
  /** Behind the drawing of an exercise */
  tile: 'linear-gradient(135deg, #4B4C4B, #242524)',
  // The pictures of the groups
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
