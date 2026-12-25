import { capitalize, formatNumber } from '@/lib/format';

test('capitalize changes only the first letter', () => {
  expect(capitalize('smith machine')).toBe('Smith machine');
  expect(capitalize('')).toBe('');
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
