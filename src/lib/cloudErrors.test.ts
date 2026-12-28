import { explainError, isOffline } from '@/lib/cloudErrors';

test('knows the codes of Supabase and what our own functions raise', () => {
  expect(explainError({ code: 'invalid_credentials' })).toMatch(/don’t match/);
  expect(explainError({ code: 'P0001', message: 'already_nudged' })).toMatch(/nudged them today/);
});

test('knows what can go wrong in the browser', () => {
  expect(explainError({ message: 'google_is_off' })).toMatch(/isn’t ready yet/);
  expect(explainError({ code: 'access_denied' })).toMatch(/didn’t sign you in/);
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

test('a problem of the server isn’t your internet', () => {
  const error = { name: 'AuthRetryableFetchError', message: 'Internal Server Error', status: 500 };
  expect(explainError(error)).toMatch(/on our side/);
  expect(explainError({ ...error, status: 0 })).toMatch(/No connection/);
});
