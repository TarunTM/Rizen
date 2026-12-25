import { useState } from 'react';

import { Button } from '@/components/Button';
import { Sheet, SheetButtons } from '@/components/Sheet';
import { formatMoment } from '@/lib/date';
import { plural } from '@/lib/format';
import { lastActivity, totalsOf, type Session } from '@/lib/session';

/** What we ask before a workout ends */
export type FinishQuestion = 'sets left' | 'nothing done' | 'discard' | 'forgotten';

type FinishSheetProps = {
  session: Session;
  /** Null: closed */
  question: FinishQuestion | null;
  onClose: () => void;
  onFinish: () => void;
  onDiscard: () => void;
};

export function FinishSheet({
  session,
  question,
  onClose,
  onFinish,
  onDiscard,
}: FinishSheetProps) {
  // The text stays until the sheet has slid away.
  const [asked, setAsked] = useState(question);
  if (question && question !== asked) setAsked(question);

  const { done, total } = totalsOf(session);
  const open = question !== null;

  const keep = (label: string, main = true) => (
    <Button label={label} variant={main ? 'primary' : 'secondary'} onPress={onClose} />
  );
  const finish = <Button label="Finish workout" onPress={onFinish} />;
  const discard = <Button label="Discard workout" variant="danger" onPress={onDiscard} />;

  switch (asked) {
    case 'sets left':
      return (
        <Sheet
          open={open}
          onClose={onClose}
          title="Finish workout?"
          text={`You have ${plural(total - done, 'set')} left. Only ticked sets are saved.`}
        >
          <SheetButtons>
            {finish}
            {keep('Keep training', false)}
          </SheetButtons>
        </Sheet>
      );

    case 'nothing done':
      return (
        <Sheet
          open={open}
          onClose={onClose}
          title="No sets ticked yet"
          text="Tick at least one set to save this workout."
        >
          <SheetButtons>
            {keep('Keep training')}
            {discard}
          </SheetButtons>
        </Sheet>
      );

    case 'discard':
      return (
        <Sheet
          open={open}
          onClose={onClose}
          title="Discard this workout?"
          text={
            done > 0
              ? `Your ${plural(done, 'ticked set')} will be deleted.`
              : 'It won’t show up in your history.'
          }
        >
          <SheetButtons>
            {keep('Keep training')}
            {discard}
          </SheetButtons>
        </Sheet>
      );

    case 'forgotten':
      return (
        <Sheet
          open={open}
          onClose={onClose}
          title="Still training?"
          text={
            done > 0
              ? `Your last set was ${formatMoment(new Date(lastActivity(session)), new Date())}. If you finish now, your time stops there.`
              : `You started this workout ${formatMoment(new Date(session.startedAt), new Date())}.`
          }
        >
          <SheetButtons>
            {done > 0 ? finish : null}
            {keep('Keep training', done === 0)}
            {discard}
          </SheetButtons>
        </Sheet>
      );

    default:
      return null;
  }
}
