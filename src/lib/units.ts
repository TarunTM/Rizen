import type { User } from '@/db/schema';
import { formatNumber } from '@/lib/format';

/** How you read and type weights. The database always holds kg, so a switch changes no history. */
export type Units = User['units'];

const KG_PER_LB = 0.45359237;

export function toUnits(kg: number, units: Units): number {
  return units === 'kg' ? kg : kg / KG_PER_LB;
}

function toKg(weight: number, units: Units): number {
  return units === 'kg' ? weight : weight * KG_PER_LB;
}

const round = (value: number, decimals: number) =>
  Math.round(value * 10 ** decimals) / 10 ** decimals;

/**
 * "62.5", without the unit. A weight comes back exactly as you typed it. If you typed it in the
 * other unit, one decimal is enough: 60 kg is 132.3 lb.
 */
export function formatWeight(kg: number, units: Units): string {
  const weight = toUnits(kg, units);
  const typed = round(weight, 2);
  return String(Math.abs(weight - typed) < 0.000001 ? typed : round(weight, 1));
}

/** "93.3 kg", for a weight that nobody typed, such as an estimate */
export function formatEstimate(kg: number, units: Units): string {
  return `${round(toUnits(kg, units), 1)} ${units}`;
}

/** All kilos (or pounds) of a set or a workout together: "4,250 kg" */
export function formatVolume(kg: number, units: Units): string {
  return `${formatNumber(toUnits(kg, units))} ${units}`;
}

/**
 * Reads what someone typed so far, and returns kg. `undefined` means: not a number we can use, so
 * keep the old one. An empty field is fine: no weight yet, or only your own body. A comma works
 * like a point.
 */
export function parseWeight(text: string, units: Units): number | null | undefined {
  const cleaned = text.trim().replace(',', '.');
  if (cleaned === '') return null;
  if (!/^(\d{1,4}(\.\d*)?|\.\d+)$/.test(cleaned)) return undefined;

  const weight = round(Number(cleaned), 2);
  return weight > 0 ? toKg(weight, units) : null;
}
