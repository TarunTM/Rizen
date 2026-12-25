import { create } from 'zustand';

import type { Exercise } from '@/db/schema';
import { stepValue, toValue, typeKey, type NumberKind } from '@/lib/keypad';
import {
  changeSet,
  currentExerciseId,
  findSet,
  followWeight,
  isDone,
  nextSet,
  tickSet,
  untickSet,
} from '@/lib/session';
import { formatWeight } from '@/lib/sets';
import { addToSession, changeSession, swapInSession, useSession } from '@/stores/session';

/** The number you are changing with the keypad */
export type Editing = {
  setId: string;
  field: NumberKind;
  /** What the field shows, such as "62." on the way to 62.5 */
  text: string;
  /** Nothing typed yet: the first digit replaces the old number. */
  fresh: boolean;
  /** Before you changed it. The next sets with the same weight follow. */
  oldWeight: number | null;
};

type LoggerStore = {
  /** The exercise whose sets you see. The others show one line. */
  openId: string | null;
  editing: Editing | null;
};

/** What is open on the logger. The numbers themselves are in stores/session.ts, and saved. */
export const useLogger = create<LoggerStore>(() => ({ openId: null, editing: null }));

const getSet = (setId: string) => {
  const { session } = useSession.getState();
  return session ? findSet(session, setId) : undefined;
};

/** Opens the exercise with your next set. */
export function openCurrentExercise() {
  const { session } = useSession.getState();
  useLogger.setState({ openId: session && currentExerciseId(session), editing: null });
}

export function openExercise(exerciseId: string) {
  closeKeypad();
  useLogger.setState({ openId: exerciseId });
}

/** Adds exercises at the end. If nothing else was left to do, the first new one opens. */
export function addAndOpen(exercises: Exercise[]) {
  const { session } = useSession.getState();
  const wasBusy = session !== null && nextSet(session, null) !== null;
  addToSession(exercises);
  if (!wasBusy) openCurrentExercise();
}

export function swapAndOpen(exerciseId: string, exercise: Exercise) {
  swapInSession(exerciseId, exercise);
  useLogger.setState({ openId: exercise.id });
}

// ───────────────────────── Keypad ─────────────────────────

export function editField(setId: string, field: NumberKind) {
  closeKeypad();
  const set = getSet(setId);
  if (!set) return;
  const text = field === 'reps' ? String(set.reps) : set.weight ? formatWeight(set.weight) : '';
  useLogger.setState({
    editing: { setId, field, text, fresh: true, oldWeight: set.weight },
  });
}

/** Every key saves at once, so the number is safe even if you never press Next. */
function showAndSave(editing: Editing, text: string, fresh: boolean) {
  const { setId, field } = editing;
  useLogger.setState({ editing: { ...editing, text, fresh } });
  const value = toValue(text, field);
  if (field === 'weight') {
    if (value !== undefined) changeSession((s) => changeSet(s, setId, { weight: value }));
  } else if (value) {
    changeSession((s) => changeSet(s, setId, { reps: value }));
  }
}

export function pressKey(key: string) {
  const { editing } = useLogger.getState();
  if (!editing) return;
  showAndSave(editing, typeKey(editing.fresh ? '' : editing.text, key, editing.field), false);
}

export function pressDelete() {
  const { editing } = useLogger.getState();
  if (!editing) return;
  showAndSave(editing, editing.fresh ? '' : editing.text.slice(0, -1), false);
}

export function pressStep(direction: -1 | 1) {
  const { editing } = useLogger.getState();
  const set = editing && getSet(editing.setId);
  if (!set) return;
  const value = stepValue(set[editing.field], editing.field, direction);
  showAndSave(editing, value === null ? '' : formatWeight(value), true);
}

/** From weight to reps, and from reps to done. */
export function pressNext() {
  const { editing } = useLogger.getState();
  const set = editing && getSet(editing.setId);
  if (!set) return;
  if (editing.field === 'weight') editField(set.id, 'reps');
  else if (isDone(set)) closeKeypad();
  else pressCheck(set.id);
}

export function closeKeypad() {
  const { editing } = useLogger.getState();
  if (!editing) return;
  if (editing.field === 'weight') {
    changeSession((s) => followWeight(s, editing.setId, editing.oldWeight));
  }
  useLogger.setState({ editing: null });
}

// ───────────────────────── Ticking ─────────────────────────

/** Ticks or unticks a set. After the last set of an exercise, the next one opens. */
export function pressCheck(setId: string) {
  closeKeypad();
  const set = getSet(setId);
  if (!set) return;

  if (isDone(set)) {
    changeSession((s) => untickSet(s, setId));
    return;
  }

  changeSession((s) => tickSet(s, setId, Date.now()));
  const { session } = useSession.getState();
  const { openId } = useLogger.getState();
  const next = session && nextSet(session, openId);
  if (next && next.item.exercise.id !== openId) {
    useLogger.setState({ openId: next.item.exercise.id });
  }
}
