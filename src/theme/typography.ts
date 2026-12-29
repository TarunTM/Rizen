import type { TextStyle } from 'react-native';

/**
 * Inter, one font file per weight. Pick the weight by its family name, not with `fontWeight`:
 * Android would draw a fake bold instead of loading the real bold file.
 */
export const fonts = {
  medium: 'Inter_500Medium',
  bold: 'Inter_700Bold',
  extraBold: 'Inter_800ExtraBold',
  black: 'Inter_900Black',
} as const;

/** Text styles from docs/design-system.md. Sizes and weights come from the final Figma screens. */
export const typography = {
  /** Title of a tab: "Workout Plans" */
  display: { fontFamily: fonts.black, fontSize: 28, lineHeight: 34, letterSpacing: -0.28 },
  /** Title of a page with a plain back arrow: "Settings" */
  pageTitle: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34 },
  /** Biggest text on a card: "Push Pull Legs" */
  title: { fontFamily: fonts.extraBold, fontSize: 22, lineHeight: 27, letterSpacing: -0.11 },
  /** Numbers. Tabular: they are all the same width, so a running timer doesn't wobble. */
  stat: {
    fontFamily: fonts.black,
    fontSize: 22,
    lineHeight: 27,
    letterSpacing: -0.11,
    fontVariant: ['tabular-nums'],
  },
  /** Your place on the leaderboard, on your column. The others are a bit smaller. */
  placeLarge: { fontFamily: fonts.black, fontSize: 54, lineHeight: 60, letterSpacing: -1 },
  place: { fontFamily: fonts.black, fontSize: 44, lineHeight: 50, letterSpacing: -0.8 },
  /** Numbers next to each other on a card */
  statSmall: {
    fontFamily: fonts.black,
    fontSize: 18,
    lineHeight: 22,
    fontVariant: ['tabular-nums'],
  },
  /** Your name on Profile and in Settings */
  name: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 24 },
  /** Title of a page you opened: "New Plan" */
  heading: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 22, letterSpacing: -0.05 },
  /** Card titles and main buttons */
  cardTitle: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 20 },
  /** Names in a list, big choices */
  rowTitle: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 18 },
  /** Text you type */
  input: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 18 },
  /** Normal text. The strong one is for field names and small buttons. */
  body: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 19 },
  bodyStrong: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 17 },
  chip: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 16 },
  /** Details under a name: "Barbell · Chest" */
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 15 },
  captionStrong: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 15 },
  /** Names of sections: "CREATED BY YOU" */
  label: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: 0.12,
    textTransform: 'uppercase',
  },
  /** Smallest text: tags, column names, bottom navigation */
  tag: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 12 },
  /** The version on the splash screen */
  version: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 13 },
  /** Only for LEVEL inside the ring, where the number says enough without it */
  ringLabel: { fontFamily: fonts.bold, fontSize: 6, lineHeight: 7, letterSpacing: 0.06 },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;
