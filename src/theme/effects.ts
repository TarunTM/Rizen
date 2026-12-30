import { radius } from './spacing';

/** Calm colours, dark enough for a white icon */
const tile = (from: string, to: string) => `linear-gradient(135deg, ${from}, ${to})`;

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
  /** Lies over the page: the Record sheet, and a menu that opens from a button */
  sheet: {
    borderWidth: 1,
    borderColor: GLASS_LINE,
    backgroundColor: '#121312',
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
  /** Under a menu that opens from a button */
  menu: '0px 12px 32px rgba(0, 0, 0, 0.5)',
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

  /** Over the cover of your profile: it fades into the page. */
  cover:
    'linear-gradient(180deg, rgba(12, 13, 12, 0.25) 0%, rgba(12, 13, 12, 0.1) 35%, #0C0D0C 100%)',

  /** Behind your initials */
  avatar: 'linear-gradient(135deg, #F2F3EF, #9A9D95)',
  /** Behind the drawing of an exercise */
  tile: 'linear-gradient(135deg, #4B4C4B, #242524)',
  // The pictures of the groups
  tileTeal: tile('#2F8F7C', '#17493F'),
  tileOrange: tile('#C2562C', '#7A3A12'),
  tilePurple: tile('#5A55C9', '#24407F'),
  tileBlue: tile('#3B7FB8', '#1F3F73'),
  tilePink: tile('#B8405E', '#5E2547'),
  tileYellow: tile('#B98A22', '#6B4A10'),
} as const;

export type GradientToken = keyof typeof gradients;

/** The ring and the icon of a badge you earned, from top to bottom */
export const badgeGradients = {
  ring: ['#F2F3EF', '#6F726A'],
  icon: ['#F2F3EF', '#C4C7BE'],
} as const;
