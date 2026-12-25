import { stepValue, toValue, typeKey, type NumberKind } from '@/lib/keypad';

const type = (keys: string, kind: NumberKind) =>
  [...keys].reduce((text, key) => typeKey(text, key, kind), '');

describe('typeKey', () => {
  it('builds up a weight', () => {
    expect(type('62.5', 'weight')).toBe('62.5');
    expect(type('.5', 'weight')).toBe('0.5');
    expect(type('05', 'weight')).toBe('5');
  });

  it('ignores keys that make no sense', () => {
    expect(type('62.5.5', 'weight')).toBe('62.55');
    expect(type('1.255', 'weight')).toBe('1.25');
    expect(type('12345', 'weight')).toBe('1234');
    expect(type('12.', 'reps')).toBe('12');
    expect(type('1234', 'reps')).toBe('123');
  });
});

describe('toValue', () => {
  it('reads weight and reps', () => {
    expect(toValue('62.5', 'weight')).toBe(62.5);
    expect(toValue('62.', 'weight')).toBe(62);
    expect(toValue('8', 'reps')).toBe(8);
  });

  it('allows no weight, but never no reps', () => {
    expect(toValue('', 'weight')).toBeNull();
    expect(toValue('0', 'weight')).toBeNull();
    expect(toValue('', 'reps')).toBeUndefined();
    expect(toValue('0', 'reps')).toBeUndefined();
  });
});

describe('stepValue', () => {
  it('goes up and down', () => {
    expect(stepValue(60, 'weight', 1)).toBe(62.5);
    expect(stepValue(null, 'weight', 1)).toBe(2.5);
    expect(stepValue(8, 'reps', -1)).toBe(7);
  });

  it('stops at no weight and at one rep', () => {
    expect(stepValue(2.5, 'weight', -1)).toBeNull();
    expect(stepValue(null, 'weight', -1)).toBeNull();
    expect(stepValue(1, 'reps', -1)).toBe(1);
  });
});
