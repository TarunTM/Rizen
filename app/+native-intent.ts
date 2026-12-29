import { keepInvite } from '@/cloud/invite';
import { codeOfInvite } from '@/lib/links';

/**
 * Every link that opens the app comes through here first. An invite waits until you are signed in,
 * all others go straight to their page.
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  try {
    const code = codeOfInvite(path);
    if (code === null) return path;
    keepInvite(code);
  } catch (error) {
    // The app would close if this threw.
    console.warn('Could not read this link:', error);
    return path;
  }
  // Is the app already open? Then nothing moves here: the page for the code comes on top.
  return initial ? '/' : null;
}
