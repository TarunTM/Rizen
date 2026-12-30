import { useState } from 'react';

import { deleteAccount } from '@/cloud/account';
import { emptyPhone } from '@/cloud/ownData';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Sheet, SheetButtons } from '@/components/Sheet';
import { explainError } from '@/lib/cloudErrors';

type AccountSheetProps = { open: boolean; email: string | null; onClose: () => void };

/** What your account holds, and removing it for good */
export function AccountSheet({ open, email, onClose }: AccountSheetProps) {
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setDeleting(false);
    setError(null);
    onClose();
  };

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteAccount();
      // Or the next person to log in here would get it.
      emptyPhone();
      close();
    } catch (reason) {
      setError(explainError(reason));
    } finally {
      setBusy(false);
    }
  };

  if (deleting) {
    return (
      <Sheet
        open={open}
        onClose={close}
        title="Delete your account?"
        text="This removes your account and everything in it, also from this phone: your profile, plans, workouts, weight and steps. You also leave your groups. It can’t be undone."
      >
        <SheetButtons>
          {error ? (
            <AppText role="alert" color="danger">
              {error}
            </AppText>
          ) : null}
          <Button label="Keep my account" variant="secondary" onPress={close} />
          <Button
            label={busy ? 'One moment…' : 'Delete everything'}
            variant="danger"
            disabled={busy}
            onPress={remove}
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
      text="Your profile, plans, workouts, weight and steps are saved in this account. Your groups only see your name, character and weekly goal, and which workouts you finished and when."
    >
      <SheetButtons>
        <Button label="Done" variant="secondary" onPress={close} />
        <Button label="Delete account" variant="danger" onPress={() => setDeleting(true)} />
      </SheetButtons>
    </Sheet>
  );
}
