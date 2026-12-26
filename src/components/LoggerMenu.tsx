import { useRouter } from 'expo-router';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowLeftRight from 'lucide-react-native/icons/arrow-left-right';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import BookOpen from 'lucide-react-native/icons/book-open';
import Timer from 'lucide-react-native/icons/timer';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { Sheet, SheetButtons, SheetRow } from '@/components/Sheet';
import { plural } from '@/lib/format';
import {
  changeRest,
  findExercise,
  isDone,
  moveExercise,
  removeExercise,
  type Session,
} from '@/lib/session';
import { formatRest, REST_OPTIONS } from '@/lib/sets';
import { openCurrentExercise } from '@/stores/logger';
import { changeSession } from '@/stores/session';

type LoggerMenuProps = {
  session: Session;
  exerciseId: string | null;
  open: boolean;
  onClose: () => void;
};

/** The three dots on an exercise. The same sheet then shows the rest times, or asks if you are sure. */
export function LoggerMenu({ session, exerciseId, open, onClose }: LoggerMenuProps) {
  const router = useRouter();
  const [part, setPart] = useState<'menu' | 'rest' | 'remove'>('menu');

  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setPart('menu');
  }

  // After removing the exercise, its name stays until the sheet has slid away.
  const found = exerciseId === null ? undefined : findExercise(session, exerciseId);
  const [last, setLast] = useState(found);
  if (found && found !== last) setLast(found);
  const item = found ?? last;
  if (!item) return null;

  const { id, name } = item.exercise;
  const position = session.exercises.findIndex(({ exercise }) => exercise.id === id);
  const done = item.sets.filter(isDone).length;

  const remove = () => {
    onClose();
    changeSession((current) => removeExercise(current, id));
    openCurrentExercise();
  };

  if (part === 'rest') {
    return (
      <Sheet open={open} onClose={onClose} title="Rest between sets" text={name}>
        {REST_OPTIONS.map((seconds) => (
          <SheetRow
            key={seconds}
            label={formatRest(seconds)}
            selected={seconds === item.restSec}
            onPress={() => {
              changeSession((current) => changeRest(current, id, seconds));
              onClose();
            }}
          />
        ))}
      </Sheet>
    );
  }

  if (part === 'remove') {
    return (
      <Sheet
        open={open}
        onClose={onClose}
        title={`Remove ${name}?`}
        text={`Your ${plural(done, 'ticked set')} will be deleted.`}
      >
        <SheetButtons>
          <Button label="Keep it" onPress={onClose} />
          <Button label="Remove" variant="danger" onPress={remove} />
        </SheetButtons>
      </Sheet>
    );
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={name}
      text={
        position === -1 ? 'Removed' : `Exercise ${position + 1} of ${session.exercises.length}`
      }
    >
      <SheetRow
        label="How to do it"
        icon={BookOpen}
        onPress={() => {
          onClose();
          router.navigate({ pathname: '/exercises/[id]', params: { id } });
        }}
      />
      <SheetRow
        label="Rest between sets"
        hint={formatRest(item.restSec)}
        icon={Timer}
        onPress={() => setPart('rest')}
      />
      <SheetRow
        label="Swap for another exercise"
        icon={ArrowLeftRight}
        onPress={() => {
          onClose();
          router.navigate({ pathname: '/workout/swap/[exerciseId]', params: { exerciseId: id } });
        }}
      />
      <SheetRow
        label="Move up"
        icon={ArrowUp}
        disabled={position <= 0}
        repeat
        onPress={() => changeSession((current) => moveExercise(current, id, -1))}
      />
      <SheetRow
        label="Move down"
        icon={ArrowDown}
        disabled={position === session.exercises.length - 1}
        repeat
        onPress={() => changeSession((current) => moveExercise(current, id, 1))}
      />
      <SheetRow
        label="Remove from this workout"
        icon={Trash2}
        danger
        onPress={() => (done > 0 ? setPart('remove') : remove())}
      />
    </Sheet>
  );
}
