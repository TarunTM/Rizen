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

  /**
   * Lime: only for what you should do now. The main button, and the set you tick next. One
   * exception: the days you trained at the top of Home.
   */
  primary: '#C8FF3D',
  /** Text and icons on lime, white or `progress` */
  onPrimary: '#0B0F1A',

  /**
   * The sky before sunrise: progress and everything you did. Rings, bars, charts, ticked sets, days
   * you trained. The faint one is a line, the fill sits behind text.
   */
  progress: '#A9B8F5',
  progressFaint: 'rgba(169, 184, 245, 0.35)',
  progressFill: 'rgba(169, 184, 245, 0.14)',

  /** Purple: rank, XP accents */
  secondary: '#7C5CFF',
  /** Streak and rest. The faint one is the circle behind the flame. */
  flame: '#FF6B35',
  flameFaint: 'rgba(255, 107, 53, 0.16)',
  /** First place, and the stars you give a workout */
  amber: '#E0A22A',
  /** Blue: streak freezes. The faint one is the fill behind the icon. */
  info: '#4DA3FF',
  infoFaint: 'rgba(77, 163, 255, 0.15)',
  /** Delete, log out. The faint one is the fill behind the text. */
  danger: '#FF4D6D',
  dangerFaint: 'rgba(255, 77, 109, 0.2)',

  /** Also: what is selected or active, and text you can tap */
  text: '#FFFFFF',
  /** The line about you on Profile */
  textSoft: '#E5E7EB',
  textSecondary: '#9CA3AF',
  /** Placeholders, column names, inactive tabs. Too faint for text people must read (3:1). */
  textTertiary: '#5A637B',

  /** Bars of a chart that aren't the one you look at. Just light enough to see on a card (3:1). */
  chartMuted: '#647089',

  /** The big number on a column of the leaderboard: yours, first place, everybody else */
  placeYou: '#3D4C96',
  placeFirst: '#6B4708',
  placeOther: '#8593BC',
  /** The hills behind the leaderboard, far and near, and the sun that comes up behind them */
  hillFar: '#141B30',
  hillNear: '#10162A',
  sun: '#A9B8F5',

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
