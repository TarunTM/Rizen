import { capitalize, formatNumber, listNames, plural } from '@/lib/format';

test('capitalize changes only the first letter', () => {
  expect(capitalize('smith machine')).toBe('Smith machine');
  expect(capitalize('')).toBe('');
});

test('plural adds an s, except for one', () => {
  expect([0, 1, 5].map((count) => plural(count, 'exercise'))).toEqual([
    '0 exercises',
    '1 exercise',
    '5 exercises',
  ]);
});

describe('formatNumber', () => {
  test.each([
    [0, '0'],
    [999, '999'],
    [1000, '1,000'],
    [3250, '3,250'],
    [1234567, '1,234,567'],
    [-1500, '-1,500'],
  ])('%p becomes %p', (value, text) => {
    expect(formatNumber(value)).toBe(text);
  });

  test('rounds to a whole number', () => {
    expect(formatNumber(2499.6)).toBe('2,500');
  });
});

describe('listNames', () => {
  it('names the first three and counts the others', () => {
    expect(listNames(['Bench Press', 'Squat', 'Row', 'Curl', 'Plank'])).toBe(
      'Bench Press · Squat · Row +2 more',
    );
    expect(listNames(['Bench Press', 'Squat', 'Row'])).toBe('Bench Press · Squat · Row');
    expect(listNames([])).toBe('');
  });
});
