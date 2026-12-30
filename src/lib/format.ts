/** "smith machine" becomes "Smith machine". */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "1 day", "6 days" */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** The first letters of your first and last name: "Garvit Kumar Sharma" becomes "GS". */
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words.at(-1)] : words;
  // Array.from keeps an emoji or an accented letter whole.
  return letters.map((word) => Array.from(word ?? '')[0] ?? '').join('').toUpperCase();
}

/** "Bench Press · Squat · Row +2 more" */
export function listNames(names: string[], max = 3): string {
  const rest = names.length - max;
  const shown = names.slice(0, max).join(' · ');
  // That space never breaks, so "+2" and "more" stay on one line.
  return rest > 0 ? `${shown} +${rest}\u00a0more` : shown;
}

/** Little room for a big number: 12,480 becomes "12.5K" and 1,240,000 becomes "1.2M". */
export function formatShort(value: number): string {
  if (Math.round(value) < 10_000) return formatNumber(value);
  const [short, letter] =
    Math.round(value / 1000) < 1000 ? [value / 1000, 'K'] : [value / 1_000_000, 'M'];
  // One decimal says enough, and from 100 on none at all.
  return `${short < 100 ? Math.round(short * 10) / 10 : Math.round(short)}${letter}`;
}

/** Whole number with thousands separators: 3250 becomes "3,250". */
export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 1 → "1st", 2 → "2nd", 11 → "11th" */
export function ordinal(value: number): string {
  const teen = value % 100 >= 11 && value % 100 <= 13;
  return `${value}${(teen ? undefined : ['', 'st', 'nd', 'rd'][value % 10]) || 'th'}`;
}
