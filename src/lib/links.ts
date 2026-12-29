import { toCode, type Group } from '@/lib/group';

/** Where the website is: the folder website/. If it moves to rizenapp.in, only this changes. */
export const WEBSITE = 'https://taruntm.github.io/Rizen';

export const PRIVACY_POLICY = `${WEBSITE}/privacy/`;

/**
 * Opens a page that opens the app. The code comes after a #, because a browser keeps that part to
 * itself: the website never gets to know it.
 */
export const inviteLink = (code: string): string => `${WEBSITE}/join/#${code}`;

/** What your friends get. The code is there for who can't open the link. */
export const inviteText = ({ name, code }: Pick<Group, 'name' | 'code'>): string =>
  `Train with me in "${name}" on Rizen: ${inviteLink(code)}\n` +
  `Or open Groups in the app and type the code ${code}.`;

/**
 * The code in an invite link, or null if it is another link. A link that was cut off gives what is
 * left of its code. Knows "rizen://join/K7M2XQ", the same from Expo Go ("exp://…/--/join/K7M2XQ"),
 * and the link to the website.
 */
export function codeOfInvite(link: string): string | null {
  const path = link.startsWith(WEBSITE)
    ? link.slice(WEBSITE.length)
    : link.replace(/^.*\/--(?=\/)/, '').replace(/^[a-z]+:\/\//, '/');
  const found = path.match(/^\/join(?:[/#]+([^/?#]*))?(?:[/?].*)?$/);
  return found ? toCode(found[1] ?? '') : null;
}
