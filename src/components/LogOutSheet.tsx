import { useState } from 'react';

import { signOut } from '@/cloud/account';
import { sync } from '@/cloud/sync';
import { hasUnsent } from '@/cloud/synced';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Sheet, SheetButtons } from '@/components/Sheet';
import { isDemo } from '@/db/demoMode';
import { explainError } from '@/lib/cloudErrors';
import { stopNudges } from '@/notifications/push';
import { useSession } from '@/stores/session';

const MAX_WAIT_MS = 5000;

/** Saves your last changes in your account first, then logs you out on this phone. */
export function LogOutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const training = useSession(({ session }) => session !== null);
  const [busy, setBusy] = useState(false);
  /** We tried, and your account doesn't have everything. */
  const [unsent, setUnsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setUnsent(false);
    setError(null);
    onClose();
  };

  const logOut = async (anyway: boolean) => {
    setBusy(true);
    setError(null);
    try {
      if (!isDemo && !anyway) {
        // Without a connection it would keep trying for a while.
        await Promise.race([sync(), new Promise((done) => setTimeout(done, MAX_WAIT_MS))]);
        if (hasUnsent()) return setUnsent(true);
      }
      await stopNudges();
      await signOut();
      close();
    } catch (reason) {
      setError(explainError(reason));
    } finally {
      setBusy(false);
    }
  };

  if (training) {
    return (
      <Sheet
        open={open}
        onClose={close}
        title="You are in a workout"
        text="Finish or discard it first, then you can log out."
      >
        <SheetButtons>
          <Button label="Got it" variant="secondary" onPress={close} />
        </SheetButtons>
      </Sheet>
    );
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Log out?"
      text={
        unsent
          ? 'Your newest changes aren’t in your account yet. Check your internet and try again. If you log out now, they stay on this phone until you log in here again.'
          : 'Everything is saved in your account. Log in again to continue where you were.'
      }
    >
      <SheetButtons>
        {error ? (
          <AppText role="alert" color="danger">
            {error}
          </AppText>
        ) : null}
        <Button label="Stay logged in" variant="secondary" onPress={close} />
        {unsent ? (
          <Button
            label={busy ? 'One moment…' : 'Try again'}
            variant="secondary"
            disabled={busy}
            onPress={() => logOut(false)}
          />
        ) : null}
        <Button
          label={busy ? 'One moment…' : unsent ? 'Log out anyway' : 'Log out'}
          variant="danger"
          disabled={busy}
          onPress={() => logOut(unsent)}
        />
      </SheetButtons>
    </Sheet>
  );
}
