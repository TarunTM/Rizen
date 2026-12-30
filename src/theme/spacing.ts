/** 4-pt grid from docs/design-system.md. */
export const spacing = {
  xs: 4,
  sm: 8,
  ms: 12,
  md: 16,
  ml: 20,
  lg: 24,
  xl: 32,
} as const;

/** Space between the screen edge and its content */
export const screenPadding = {
  /** Everything on a tab: text and cards line up. */
  tab: spacing.md,
  /** Pages you open from a tab, such as the plan builder */
  page: spacing.ml,
} as const;

export const radius = {
  /** Small fields inside a card */
  field: 8,
  /** Number choices, keys */
  option: 12,
  /** Pictures: exercises, workouts and plans */
  picture: 14,
  /** Text fields, big choices */
  control: 18,
  /** Small cards: Log weight, a menu */
  small: 20,
  card: 24,
  sheet: 28,
  /** Fully round: all buttons, chips, search fields, progress bars */
  full: 999,
} as const;

export const size = {
  /** Smallest area a thumb can hit reliably. Nothing tappable goes below this. */
  tapTarget: 48,
  /** Main button */
  buttonHeight: 56,
  /** Main button inside a card or the Record sheet */
  buttonCompactHeight: 54,
  /** Text field */
  inputHeight: 56,
  searchHeight: 50,

  // Drawn heights from Figma, smaller than a thumb needs. The area you can tap is still tapTarget.
  chipHeight: 34,
  pillHeight: 35,
  pillSmallHeight: 32,
  fieldHeight: 36,
  /** Numbers on the logger. Bigger: you tap them with tired hands. */
  loggerFieldHeight: 44,
  loggerRowHeight: 56,
  keypadKeyHeight: 52,
  /** Round buttons in a page header */
  roundButton: 40,
  /** Exercise pictures: in a list, and in front of a card title */
  tile: 48,
  tileSmall: 32,

  /** Line around outlined buttons */
  outline: 1.5,

  icon: 24,
  iconMedium: 20,
  iconSmall: 18,
  iconTiny: 14,
} as const;
