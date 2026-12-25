import { fingerprint } from '@/lib/fingerprint';

describe('fingerprint', () => {
  test('is the same for the same text', () => {
    expect(fingerprint('Bench Press')).toBe(fingerprint('Bench Press'));
  });

  test.each([
    ['one letter', 'Bench Press', 'Bench Presz'],
    ['the order', 'ab', 'ba'],
    ['an extra space', 'Squat', 'Squat '],
  ])('changes with %s', (_, before, after) => {
    expect(fingerprint(before)).not.toBe(fingerprint(after));
  });

  test('stays inside the range SQLite accepts, also for long text', () => {
    const result = fingerprint('Push through your whole foot. '.repeat(5000));
    expect(Number.isInteger(result)).toBe(true);
    expect(Math.abs(result)).toBeLessThanOrEqual(2 ** 31);
  });
});
