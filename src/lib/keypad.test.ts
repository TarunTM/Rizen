import { stepText, toValue, typeKey, type NumberKind } from '@/lib/keypad';
import { formatWeight } from '@/lib/units';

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
    expect(toValue('62.5', 'weight', 'kg')).toBe(62.5);
    expect(toValue('62.', 'weight', 'kg')).toBe(62);
    expect(toValue('8', 'reps', 'kg')).toBe(8);
  });

  it('saves kg if you type pounds, but leaves reps alone', () => {
    expect(toValue('100', 'weight', 'lb')).toBeCloseTo(45.359237, 9);
    expect(toValue('8', 'reps', 'lb')).toBe(8);
  });

  it('allows no weight, but never no reps', () => {
    expect(toValue('', 'weight', 'kg')).toBeNull();
    expect(toValue('0', 'weight', 'kg')).toBeNull();
    expect(toValue('', 'reps', 'kg')).toBeUndefined();
    expect(toValue('0', 'reps', 'kg')).toBeUndefined();
  });
});

describe('stepText', () => {
  it('goes up and down', () => {
    expect(stepText('60', 'weight', 1, 'kg')).toBe('62.5');
    expect(stepText('', 'weight', 1, 'kg')).toBe('2.5');
    expect(stepText('62.', 'weight', -1, 'kg')).toBe('59.5');
    expect(stepText('8', 'reps', -1, 'kg')).toBe('7');
  });

  it('takes bigger steps in pounds, but not in reps', () => {
    expect(stepText('135', 'weight', 1, 'lb')).toBe('140');
    expect(stepText('132.3', 'weight', 1, 'lb')).toBe('137.3');
    expect(stepText('8', 'reps', 1, 'lb')).toBe('9');
  });

  it('stops at no weight and at one rep', () => {
    expect(stepText('2.5', 'weight', -1, 'kg')).toBe('');
    expect(stepText('', 'weight', -1, 'kg')).toBe('');
    expect(stepText('5', 'weight', -1, 'lb')).toBe('');
    expect(stepText('1', 'reps', -1, 'kg')).toBe('1');
    expect(stepText('999', 'reps', 1, 'kg')).toBe('999');
  });

  it('stays on whole steps, however often you press', () => {
    // The app saves kg after every press, and shows it again in lb.
    let text = '45';
    for (let press = 1; press <= 100; press++) {
      text = stepText(text, 'weight', 1, 'lb');
      text = formatWeight(toValue(text, 'weight', 'lb')!, 'lb');
      expect(text).toBe(String(45 + press * 5));
    }
  });
});
