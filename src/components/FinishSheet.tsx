import { useState } from 'react';

import { Button } from '@/components/Button';
import { Sheet, SheetButtons } from '@/components/Sheet';
import { formatMoment } from '@/lib/date';
import { plural } from '@/lib/format';
import { isOver, lastActivity, totalsOf, type Session } from '@/lib/session';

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
  // What it says stays until the sheet has slid away, also if your answer changed the workout.
  const [asked, setAsked] = useState({ question, session });
  if (question && (question !== asked.question || session !== asked.session)) {
    setAsked({ question, session });
  }

  const { done, total } = totalsOf(asked.session);
  const open = question !== null;
  const now = new Date();
  // Hours ago. What you do now would count for that day, not for today.
  const over = isOver(asked.session, now.getTime());

  const keep = (label: string, main = true) => (
    <Button label={label} variant={main ? 'primary' : 'secondary'} onPress={onClose} />
  );
  const finish = <Button label="Finish workout" onPress={onFinish} />;
  const discard = <Button label="Discard workout" variant="danger" onPress={onDiscard} />;

  switch (asked.question) {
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
            {keep(over ? 'Keep it' : 'Keep training')}
            {discard}
          </SheetButtons>
        </Sheet>
      );

    case 'forgotten': {
      const since = formatMoment(new Date(lastActivity(asked.session)), now);

      if (done > 0) {
        return (
          <Sheet
            open={open}
            onClose={onClose}
            title={over ? 'Finish this workout?' : 'Still training?'}
            text={`Your last set was ${since}. If you finish now, your time stops there.`}
          >
            <SheetButtons>
              {finish}
              {over ? null : keep('Keep training', false)}
              {discard}
            </SheetButtons>
          </Sheet>
        );
      }

      return (
        <Sheet
          open={open}
          onClose={onClose}
          title={over ? 'Ready to train?' : 'Still training?'}
          text={
            over
              ? `You opened this workout ${since}. Start now, and the time starts at zero.`
              : `You started this workout ${since}.`
          }
        >
          <SheetButtons>
            {keep(over ? 'Start now' : 'Keep training')}
            {discard}
          </SheetButtons>
        </Sheet>
      );
    }

    default:
      return null;
  }
}
