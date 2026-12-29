import { CHARACTER_IDS, characterOf, charactersOf } from '@/lib/characters';

const person = (id: string, character: string | null = null) => ({ id, character });

describe('your animal', () => {
  test('is the one you picked', () => {
    expect(characterOf(person('a', 'wolf'))).toBe('wolf');
  });

  test('stays the same until you pick one', () => {
    expect(characterOf(person('a'))).toBe(characterOf(person('a')));
    expect(CHARACTER_IDS).toContain(characterOf(person('a')));
  });

  test('is one we know, also if a newer app has more of them', () => {
    expect(CHARACTER_IDS).toContain(characterOf(person('a', 'unicorn')));
    // Every object has this word in it, but it isn't an animal.
    expect(CHARACTER_IDS).toContain(characterOf(person('a', 'toString')));
  });
});

describe('the animals in a group', () => {
  test('are all different as long as there are enough', () => {
    const people = Array.from({ length: 12 }, (_, index) => person(`person ${index}`));
    expect(new Set(charactersOf(people).values()).size).toBe(12);
  });

  test('leave the picked ones alone, also when two people picked the same', () => {
    const first = characterOf(person('a'));
    const animals = charactersOf([person('a'), person('b', first), person('c', first)]);
    expect(animals.get('b')).toBe(first);
    expect(animals.get('c')).toBe(first);
    expect(animals.get('a')).not.toBe(first);
  });

  test('start again when all are taken', () => {
    const people = Array.from({ length: 30 }, (_, index) => person(`person ${index}`));
    const animals = charactersOf(people);
    expect(animals.size).toBe(30);
    for (const id of animals.values()) expect(CHARACTER_IDS).toContain(id);
  });
});
