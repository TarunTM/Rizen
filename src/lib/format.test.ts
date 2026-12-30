import {
  capitalize,
  formatNumber,
  formatShort,
  initialsOf,
  listNames,
  ordinal,
  plural,
} from '@/lib/format';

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

describe('formatShort', () => {
  test.each([
    [0, '0'],
    [9999, '9,999'],
    [9999.6, '10K'],
    [12_480, '12.5K'],
    [99_940, '99.9K'],
    [182_400, '182K'],
    [999_400, '999K'],
    [999_600, '1M'],
    [1_240_000, '1.2M'],
    [123_400_000, '123M'],
  ])('%p becomes %p', (value, text) => {
    expect(formatShort(value)).toBe(text);
  });
});

describe('listNames', () => {
  it('names the first three and counts the others', () => {
    expect(listNames(['Bench Press', 'Squat', 'Row', 'Curl', 'Plank'])).toBe(
      'Bench Press · Squat · Row +2\u00a0more',
    );
    expect(listNames(['Bench Press', 'Squat', 'Row'])).toBe('Bench Press · Squat · Row');
    expect(listNames([])).toBe('');
  });
});

test('initialsOf takes the first and the last name', () => {
  expect(initialsOf('Garvit')).toBe('G');
  expect(initialsOf(' garvit  kumar sharma ')).toBe('GS');
  expect(initialsOf('💪 Max')).toBe('💪M');
  expect(initialsOf('')).toBe('');
});

test('ordinal writes places', () => {
  expect([1, 2, 3, 4, 10, 11, 12, 13, 21, 22, 101, 111].map(ordinal)).toEqual(
    ['1st', '2nd', '3rd', '4th', '10th', '11th', '12th', '13th', '21st', '22nd', '101st', '111th'],
  );
});
