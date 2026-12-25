/** 8-pt grid from docs/design-system.md. */
export const spacing = {
  /** Half step, only for tight pairs such as an icon and its label */
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

/** Space between the screen edge and its content */
export const screenPadding = spacing.md;

export const radius = {
  chip: 10,
  /** Inputs and buttons */
  control: 14,
  card: 18,
  sheet: 22,
  /** Fully round: progress bars, the Record button */
  full: 999,
} as const;

export const size = {
  /** Smallest area a thumb can hit reliably. Nothing tappable goes below this. */
  tapTarget: 48,
  buttonHeight: 52,
  /** Drawn height, from Figma. The area you can tap is still tapTarget. */
  chipHeight: 34,
  /** Line around secondary buttons and selected chips */
  outline: 1.5,
  icon: 24,
  iconSmall: 20,
} as const;
