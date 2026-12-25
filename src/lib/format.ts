/** "smith machine" becomes "Smith machine". */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "1 day", "6 days" */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** "Bench Press · Squat · Row +2 more" */
export function listNames(names: string[], max = 3): string {
  const rest = names.length - max;
  const shown = names.slice(0, max).join(' · ');
  return rest > 0 ? `${shown} +${rest} more` : shown;
}

/** Whole number with thousands separators: 3250 becomes "3,250". */
export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
