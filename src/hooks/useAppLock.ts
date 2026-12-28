import { useAccount } from '@/cloud/account';
import { useOwnData } from '@/cloud/ownData';
import { useSession } from '@/stores/session';

/**
 * - `unknown`: for a moment at the start
 * - `locked`: you see the sign-in page
 * - `open`: you see the app
 *
 * Works without a connection: the phone remembers your login.
 */
export function useAppLock(): 'unknown' | 'locked' | 'open' {
  const status = useAccount((account) => account.status);
  const data = useOwnData(({ state }) => state);
  const training = useSession(({ session }) => session !== null);

  // A login can end by itself, for example after a new password on another phone. Never in the
  // middle of a workout: logging comes first.
  if (training && data !== 'taken') return 'open';
  if (status === 'signed out') return 'locked';
  if (status === 'unknown' || data === 'closed') return 'unknown';
  return data === 'ready' ? 'open' : 'locked';
}
