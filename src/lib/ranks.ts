/**
 * Your rank comes from the XP of the season, see season.ts. Five of them have three steps, and at
 * the top there is one more. `step` is the XP from one step to the next. With full weeks you are
 * Elite Rizen in week 12.
 */
export const TIERS = [
  { id: 'iron', name: 'Iron', from: 0, step: 150 },
  { id: 'bronze', name: 'Bronze', from: 450, step: 250 },
  { id: 'silver', name: 'Silver', from: 1200, step: 350 },
  { id: 'gold', name: 'Gold', from: 2250, step: 450 },
  { id: 'diamond', name: 'Diamond', from: 3600, step: 600 },
  { id: 'elite', name: 'Elite Rizen', from: 5400, step: null },
] as const;

/** Each one has its own emblem. */
export type TierId = (typeof TIERS)[number]['id'];

export type Rank = {
  tier: TierId;
  /** "Silver 1" */
  name: string;
  /** XP in a season to get there */
  xp: number;
};

/** All 16, the lowest first */
export const RANKS: readonly Rank[] = TIERS.flatMap(({ id, name, from, step }): Rank[] =>
  step === null
    ? [{ tier: id, name, xp: from }]
    : [0, 1, 2].map((index) => ({
        tier: id,
        name: `${name} ${index + 1}`,
        xp: from + index * step,
      })),
);

/** `trained`: you ever finished a workout. Null before that: your first one unlocks Iron 1. */
export function rankOf(seasonXp: number, trained: boolean): Rank | null {
  if (!trained) return null;
  return RANKS.findLast(({ xp }) => seasonXp >= xp) ?? RANKS[0]!;
}

/** Null if you have the highest one. */
export function rankAfter(rank: Rank | null): Rank | null {
  return RANKS[rank ? RANKS.indexOf(rank) + 1 : 0] ?? null;
}

/** How far you are towards the next rank. At the top there is none, so `target` is null. */
export function stepProgress(seasonXp: number): { xp: number; target: number | null } {
  const rank = rankOf(seasonXp, true)!;
  const next = rankAfter(rank);
  return { xp: seasonXp - rank.xp, target: next && next.xp - rank.xp };
}
