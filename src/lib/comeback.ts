/** A Comeback workout has about this much of the sets. */
const SHARE_OF_SETS = 0.55;

/**
 * A shorter version of a workout: the first exercises, because those are the main lifts, up to a bit
 * more than half of the sets.
 */
export function trimForComeback<Item extends { sets: unknown[] }>(exercises: Item[]): Item[] {
  const total = exercises.reduce((sum, { sets }) => sum + sets.length, 0);
  let left = Math.max(1, Math.round(total * SHARE_OF_SETS));

  const kept: Item[] = [];
  for (const item of exercises) {
    // One lonely set isn't worth walking to another machine.
    if (left === 0 || (left === 1 && kept.length > 0)) break;
    const sets = item.sets.slice(0, left);
    kept.push({ ...item, sets });
    left -= sets.length;
  }
  return kept;
}
