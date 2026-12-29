import { useAccount } from '@/cloud/account';
import { useOwnData } from '@/cloud/ownData';
import { useSession } from '@/stores/session';
import { useWelcome } from '@/stores/welcome';

/**
 * - `unknown`: for a moment at the start
 * - `locked`: you see the sign-in page
 * - `welcome`: your account is new, so you see the first questions
 * - `open`: you see the app
 *
 * Works without a connection: the phone remembers your login.
 */
export function useAppLock(): 'unknown' | 'locked' | 'welcome' | 'open' {
  const status = useAccount((account) => account.status);
  const data = useOwnData(({ state }) => state);
  const training = useSession(({ session }) => session !== null);
  const welcome = useWelcome(({ open }) => open);

  // A login can end by itself, for example after a new password on another phone. Never in the
  // middle of a workout: logging comes first.
  if (training && data !== 'taken') return 'open';
  if (status === 'signed out') return 'locked';
  if (status === 'unknown' || data === 'closed') return 'unknown';
  if (data !== 'ready') return 'locked';
  return welcome ? 'welcome' : 'open';
}
