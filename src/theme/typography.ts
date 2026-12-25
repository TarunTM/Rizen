import type { TextStyle } from 'react-native';

/**
 * Inter, one font file per weight. Pick the weight by its family name, not with `fontWeight`:
 * Android would draw a fake bold instead of loading the real bold file.
 */
export const fonts = {
  regular: 'Inter_400Regular',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/** Text styles from docs/design-system.md. */
export const typography = {
  display: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 41 },
  title: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28 },
  /** Tabular numbers are all the same width, so a running timer doesn't wobble. */
  stat: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, fontVariant: ['tabular-nums'] },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.96, // 8% of 12
    textTransform: 'uppercase',
  },

  // Three extras the components need.
  /** Button text */
  button: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 20 },
  /** Small text in normal case: chips, captions */
  caption: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  /** Names in the bottom navigation, from Figma */
  tabLabel: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 12 },
} as const satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof typography;
