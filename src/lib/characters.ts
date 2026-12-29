import { fingerprint } from '@/lib/fingerprint';

/** The gym animals. The ids are saved on the server, so never change them. */
export const CHARACTERS = {
  tiger: 'Tiger',
  bear: 'Bear',
  fox: 'Fox',
  panda: 'Panda',
  lion: 'Lion',
  koala: 'Koala',
  rabbit: 'Rabbit',
  frog: 'Frog',
  penguin: 'Penguin',
  wolf: 'Wolf',
  cat: 'Cat',
  axolotl: 'Axolotl',
} as const;

export type CharacterId = keyof typeof CHARACTERS;
export const CHARACTER_IDS = Object.keys(CHARACTERS) as CharacterId[];

/** False too for one from a newer version of the app. */
const isCharacter = (id: string | null): id is CharacterId =>
  CHARACTER_IDS.includes(id as CharacterId);

/** The one you picked. Until then you have one too, and it stays the same. */
export const characterOf = (person: { id: string; character: string | null }): CharacterId =>
  isCharacter(person.character)
    ? person.character
    : CHARACTER_IDS[Math.abs(fingerprint(person.id)) % CHARACTER_IDS.length]!;

/**
 * Everybody's animal in one group. Who hasn't picked one gets one that nobody else there has, or
 * you would often see the same face twice.
 */
export function charactersOf(
  people: { id: string; character: string | null }[],
): Map<string, CharacterId> {
  const picked = people.filter(({ character }) => isCharacter(character));
  const result = new Map(picked.map((person) => [person.id, characterOf(person)]));
  const taken = new Set(result.values());
  for (const person of people) {
    if (result.has(person.id)) continue;
    const start = CHARACTER_IDS.indexOf(characterOf(person));
    const inOrder = [...CHARACTER_IDS.slice(start), ...CHARACTER_IDS.slice(0, start)];
    const free = inOrder.find((id) => !taken.has(id)) ?? inOrder[0]!;
    result.set(person.id, free);
    taken.add(free);
  }
  return result;
}
