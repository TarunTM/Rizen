import { formatEstimate, formatVolume, formatWeight, parseWeight, toUnits } from '@/lib/units';

describe('formatWeight', () => {
  it('leaves out decimals that say nothing', () => {
    const weights = [60, 62.5, 1.25, 0.1 + 0.2].map((kg) => formatWeight(kg, 'kg'));
    expect(weights).toEqual(['60', '62.5', '1.25', '0.3']);
  });

  it('gives a weight from the other unit one decimal', () => {
    expect(formatWeight(60, 'lb')).toBe('132.3');
    expect(formatWeight(100, 'lb')).toBe('220.5');
    expect(formatWeight(parseWeight('135', 'lb')!, 'kg')).toBe('61.2');
  });

  it('shows every weight exactly as you typed it', () => {
    // Every quarter up to 999.75: the smallest plates there are.
    const typed = Array.from({ length: 3999 }, (_, index) => String((index + 1) / 4));
    for (const units of ['kg', 'lb'] as const) {
      expect(typed.map((text) => formatWeight(parseWeight(text, units)!, units))).toEqual(typed);
    }
  });
});

describe('parseWeight', () => {
  test.each([
    ['60', 60],
    ['62.5', 62.5],
    ['62,5', 62.5],
    // While you are still typing "62.5"
    ['62.', 62],
    ['.5', 0.5],
    ['1.256', 1.26],
    ['', null],
    ['  ', null],
    ['0', null],
    ['.', undefined],
    ['1.2.3', undefined],
    ['12345', undefined],
    ['-20', undefined],
    ['60 kg', undefined],
  ])('"%s" is %p', (text, expected) => {
    expect(parseWeight(text, 'kg')).toBe(expected);
  });

  it('returns kg, also if you type pounds', () => {
    expect(parseWeight('100', 'lb')).toBeCloseTo(45.359237, 9);
    expect(parseWeight('', 'lb')).toBeNull();
    expect(parseWeight('0', 'lb')).toBeNull();
    expect(parseWeight('.', 'lb')).toBeUndefined();
  });
});

test('formatVolume rounds to a whole number', () => {
  expect(formatVolume(4250.4, 'kg')).toBe('4,250 kg');
  expect(formatVolume(4250.4, 'lb')).toBe('9,371 lb');
  expect(formatVolume(0, 'lb')).toBe('0 lb');
});

test('formatEstimate keeps one decimal', () => {
  expect(formatEstimate(93.333, 'kg')).toBe('93.3 kg');
  expect(formatEstimate(82.25, 'kg')).toBe('82.3 kg');
  expect(formatEstimate(100, 'lb')).toBe('220.5 lb');
});

test('toUnits leaves kg alone', () => {
  expect(toUnits(80, 'kg')).toBe(80);
  expect(toUnits(45.359237, 'lb')).toBeCloseTo(100, 9);
});
