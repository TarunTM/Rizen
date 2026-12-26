/**
 * The six ranks from Figma. A rank is a name for a range of levels, so it comes from showing up and
 * never goes down. Level 18 is Diamond and level 19 is Elite Rizen, as on the final screens.
 */
export const RANKS = [
  { id: 'iron', name: 'Iron', level: 1 },
  { id: 'bronze', name: 'Bronze', level: 3 },
  { id: 'silver', name: 'Silver', level: 6 },
  { id: 'gold', name: 'Gold', level: 10 },
  { id: 'diamond', name: 'Diamond', level: 14 },
  { id: 'elite', name: 'Elite Rizen', level: 19 },
] as const;

export type Rank = (typeof RANKS)[number];
export type RankId = Rank['id'];

/** `trained`: you finished at least one workout. Null before that: your first one unlocks Iron. */
export function rankOf(level: number, trained: boolean): Rank | null {
  if (!trained) return null;
  return RANKS.findLast((rank) => level >= rank.level) ?? RANKS[0];
}

/** Null if you have the highest one. */
export function rankAfter(rank: Rank | null): Rank | null {
  return RANKS[rank ? RANKS.indexOf(rank) + 1 : 0] ?? null;
}
