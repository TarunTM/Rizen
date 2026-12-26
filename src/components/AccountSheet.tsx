import { useState } from 'react';

import { deleteAccount, signOut } from '@/cloud/account';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Sheet, SheetButtons } from '@/components/Sheet';
import { explainError } from '@/lib/cloudErrors';
import { stopNudges } from '@/notifications/push';

type AccountSheetProps = { open: boolean; email: string | null; onClose: () => void };

/** Signing out, and removing the account for good */
export function AccountSheet({ open, email, onClose }: AccountSheetProps) {
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setDeleting(false);
    setError(null);
    onClose();
  };

  const run = async (step: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await step();
      close();
    } catch (reason) {
      setError(explainError(reason));
    } finally {
      setBusy(false);
    }
  };

  const problem = error ? (
    <AppText role="alert" color="flame">
      {error}
    </AppText>
  ) : null;

  if (deleting) {
    return (
      <Sheet
        open={open}
        onClose={close}
        title="Delete your account?"
        text="This removes your account, the workouts saved in it, and you from your group. It can’t be undone. Everything on this phone stays."
      >
        <SheetButtons>
          {problem}
          <Button label="Keep my account" variant="secondary" onPress={close} />
          <Button
            label="Delete account"
            variant="danger"
            disabled={busy}
            onPress={() => run(deleteAccount)}
          />
        </SheetButtons>
      </Sheet>
    );
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title={email ?? 'Your account'}
      text="Your finished workouts are saved to this account. Your body weight and steps stay on this phone."
    >
      <SheetButtons>
        {problem}
        <Button
          label="Log out"
          variant="secondary"
          disabled={busy}
          onPress={() =>
            run(async () => {
              await stopNudges();
              await signOut();
            })
          }
        />
        <Button label="Delete account" variant="danger" onPress={() => setDeleting(true)} />
      </SheetButtons>
    </Sheet>
  );
}
