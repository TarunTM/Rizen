import { explainError, isOffline } from '@/lib/cloudErrors';

test('knows the codes of Supabase and what our own functions raise', () => {
  expect(explainError({ code: 'invalid_credentials' })).toMatch(/don’t match/);
  expect(explainError({ code: 'P0001', message: 'already_nudged' })).toMatch(/nudged them today/);
});

test('says so if there is no connection', () => {
  expect(isOffline(new TypeError('Network request failed'))).toBe(true);
  expect(explainError({ code: '', message: 'TypeError: Network request failed' })).toMatch(
    /No connection/,
  );
});

test('never shows technical text', () => {
  expect(explainError({ code: '42501', message: 'permission denied for table x' })).toBe(
    'Something went wrong on our side. Try again in a moment.',
  );
  expect(explainError(undefined)).toMatch(/went wrong/);
});
