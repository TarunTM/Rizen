/**
 * Colour tokens from docs/design-system.md, taken from the final Figma screens. Dark theme only
 * in v1. Screens and components use these names, never a hex value of their own.
 */
export const colors = {
  /** App background */
  bg: '#0B0F1A',
  /** Cards, text fields, chips */
  surface: '#161B2A',
  /** Fields inside a card, empty progress tracks */
  surface2: '#1F2638',
  /** Lines around cards and fields, dividers */
  border: '#2A3142',
  /** Fainter line, above the bar that holds the main button */
  borderFaint: '#1A2130',

  /** Lime: main CTA, active tab, selected chips, progress */
  primary: '#C8FF3D',
  /** Line around something that is switched on, such as an added exercise */
  primaryFaint: 'rgba(200, 255, 61, 0.3)',
  /** Fill behind a number that the next key will replace */
  primaryFill: 'rgba(200, 255, 61, 0.16)',
  /** Text and icons that sit on lime */
  onPrimary: '#0B0F1A',

  /** Purple: rank, XP accents */
  secondary: '#7C5CFF',
  /** Streak, alerts. The faint one is the circle behind the flame. */
  flame: '#FF6B35',
  flameFaint: 'rgba(255, 107, 53, 0.16)',
  /** Badges, warnings */
  amber: '#E0A22A',
  /** Blue: tags. The faint one is the fill behind the text. */
  info: '#4DA3FF',
  infoFaint: 'rgba(77, 163, 255, 0.15)',
  /** Delete, log out. The faint one is the fill behind the text. */
  danger: '#FF4D6D',
  dangerFaint: 'rgba(255, 77, 109, 0.2)',

  text: '#FFFFFF',
  /** The line about you on Profile */
  textSoft: '#E5E7EB',
  textSecondary: '#9CA3AF',
  /** Placeholders, column names, inactive tabs. Too faint for text people must read (3:1). */
  textTertiary: '#5A637B',

  /**
   * Progress on Home: rings, bars, days you trained. Light grey, so that the main button is the only
   * lime thing there.
   */
  neutral: '#CBD2DF',

  /** Bars of a chart that aren't the one you look at. Just light enough to see on a card (3:1). */
  chartMuted: '#647089',

  /** The disc behind the icon of a badge */
  badgeDisc: '#050C14',

  /** Bottom navigation */
  navBar: '#10141F',
  /** The Record sheet, a little darker than a card so the workout card stands out */
  recordSheet: '#12171F',
  /** Dims the page behind a sheet */
  backdrop: 'rgba(0, 0, 0, 0.6)',
} as const;

export type ColorToken = keyof typeof colors;
