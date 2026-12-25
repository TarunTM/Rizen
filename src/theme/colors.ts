/**
 * Colour tokens from docs/design-system.md. Dark theme only in v1.
 * Screens and components use these names, never a hex value of their own.
 */
export const colors = {
  /** App background */
  bg: '#0B0F1A',
  /** Cards */
  surface: '#141927',
  /** Inputs, nested cards */
  surface2: '#1B2230',
  /** Dividers, strokes, empty progress tracks */
  border: '#242B3D',

  /** Lime: main CTA, active tab, progress */
  primary: '#C8FF3D',
  /** Text and icons that sit on lime */
  onPrimary: '#0B0F1A',

  /** Purple: rank, XP accents */
  secondary: '#7C5CFF',
  /** Streak, alerts */
  flame: '#DF6032',
  /** Badges, warnings */
  amber: '#E0A22A',

  text: '#FFFFFF',
  textSecondary: '#9AA3B5',
  /** Hints and disabled only: too faint for text people need to read */
  textTertiary: '#5C6677',

  // Bottom navigation, exactly as in the "nav wrap" component in Figma.
  navBar: '#10141F',
  navBorder: '#2A3142',
  navInactive: '#5A637B',
} as const;

export type ColorToken = keyof typeof colors;
