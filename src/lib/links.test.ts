import appConfig from '../../app.json';

import { codeOfInvite, inviteLink, inviteText, PRIVACY_POLICY, WEBSITE } from '@/lib/links';

test('the invite is a link to the website, which can’t see the code', () => {
  expect(inviteLink('K7M2XQ')).toBe(`${WEBSITE}/join/#K7M2XQ`);
  expect(new URL(inviteLink('K7M2XQ')).hash).toBe('#K7M2XQ');
  expect(codeOfInvite(inviteLink('K7M2XQ'))).toBe('K7M2XQ');
});

test('the invite also says the code, for who can’t open the link', () => {
  const text = inviteText({ name: 'Iron Crew', code: 'K7M2XQ' });
  expect(text).toContain('"Iron Crew"');
  expect(text).toContain(inviteLink('K7M2XQ'));
  expect(text).toContain('type the code K7M2XQ');
});

describe('codeOfInvite', () => {
  test.each([
    ['the installed app', 'rizen://join/K7M2XQ'],
    ['Expo Go', 'exp://192.168.29.85:8081/--/join/K7M2XQ'],
    ['only the path', '/join/K7M2XQ'],
    ['small letters', 'rizen://join/k7m2xq'],
    ['a slash at the end', 'rizen://join/K7M2XQ/'],
    ['something another app added', 'rizen://join/K7M2XQ?utm_source=chat'],
  ])('reads a link from %s', (_, link) => {
    expect(codeOfInvite(link)).toBe('K7M2XQ');
  });

  test('gives what is left if the link was cut off', () => {
    expect(codeOfInvite('rizen://join/K7M')).toBe('K7M');
    expect(codeOfInvite('rizen://join/')).toBe('');
    expect(codeOfInvite('rizen://join')).toBe('');
  });

  test.each([
    'rizen://',
    'exp://192.168.29.85:8081',
    'exp://192.168.29.85:8081/--/',
    // Back from Google or from an email
    'exp://192.168.29.85:8081/--/sign-in?code=0f3c-join-12',
    'rizen://sign-in?code=abc',
    'rizen://group/join?code=K7M2XQ',
    'rizen://joining/K7M2XQ',
    PRIVACY_POLICY,
  ])('leaves %s alone', (link) => {
    expect(codeOfInvite(link)).toBeNull();
  });
});

test('Health Connect shows the same privacy policy as the app', () => {
  // app.json can't read our code, so the address is in there a second time.
  const plugin = appConfig.expo.plugins.find(
    (entry) => Array.isArray(entry) && entry[0] === './plugins/withPrivacyPolicy',
  );
  expect(plugin?.[1]).toBe(PRIVACY_POLICY);
});
