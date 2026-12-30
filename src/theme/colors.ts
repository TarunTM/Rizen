/**
 * Colour tokens from docs/design-system.md, taken from "App in the new style, version 2" in Figma.
 * Soft black and white. Dark theme only in v1. Screens and components use these names, never a hex
 * value of their own.
 */
export const colors = {
  /** App background: a soft black */
  bg: '#0C0D0C',
  /** Text fields, chips, sheets. Cards are glass, see `glass` in effects.ts. */
  surface: '#1D1E1D',
  /** Fields inside a card, empty progress tracks */
  surface2: '#2F302E',
  /** Lines around fields, dividers */
  border: '#3A3C39',
  /** Fainter line, above the bar that holds the main button */
  borderFaint: '#242524',
  /** Around something still empty: a day to come, the place where you add something */
  outline: '#4A4E47',
  /** Round icons and small pills on a glass card */
  fill: 'rgba(255, 255, 255, 0.1)',

  /** The main button, and the set you tick next */
  primary: '#F2F3EF',
  /** Text and icons on `primary`, `progress` or white */
  onPrimary: '#0C0D0C',

  /**
   * Neon: only the light in the navigation, under the page that is open. Nothing else, or it stops
   * being special.
   */
  neon: '#C8FF3D',

  /**
   * Progress and everything you did. Rings, bars, charts, ticked sets, days you trained. The faint
   * one is a line, the fill sits behind text.
   */
  progress: '#F2F3EF',
  progressFaint: 'rgba(242, 243, 239, 0.35)',
  progressFill: 'rgba(242, 243, 239, 0.14)',

  /** Orange: only the flame of the streak */
  flame: '#FF6B35',
  /** First place, and the stars you give a workout */
  amber: '#E0A22A',
  /** Blue: streak freezes. The faint one is the fill behind the icon. */
  info: '#4DA3FF',
  infoFaint: 'rgba(77, 163, 255, 0.15)',
  /** Delete, log out, and when something went wrong. The faint one is the fill behind the text. */
  danger: '#FF4D6D',
  dangerFaint: 'rgba(255, 77, 109, 0.2)',

  /** Three steps of text. First: titles, numbers, what is selected, and text you can tap. */
  text: '#F2F3EF',
  /** Second: descriptions */
  textSecondary: '#B9BDB3',
  /** Third: labels, units, placeholders. Still easy to read on a card (4.5:1). */
  textTertiary: '#8E9289',

  /** Bars of a chart that aren't the one you look at. Just light enough to see on a card (3:1). */
  chartMuted: '#747770',

  /** The big number on a column of the leaderboard: yours, first place, everybody else */
  placeYou: '#6B6E67',
  placeFirst: '#6B4708',
  placeOther: '#8E9289',
  /** The hills behind the leaderboard, far and near, and the sun that comes up behind them */
  hillFar: '#1A1B19',
  hillNear: '#131412',
  sun: '#F2F3EF',

  /** Behind the keys of the logger */
  keypad: '#141513',
  /** Dims the page behind a sheet */
  backdrop: 'rgba(0, 0, 0, 0.6)',
} as const;

export type ColorToken = keyof typeof colors;
