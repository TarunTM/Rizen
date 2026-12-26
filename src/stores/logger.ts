import { create } from 'zustand';

import type { Exercise } from '@/db/schema';
import { stepText, toValue, typeKey, type NumberKind } from '@/lib/keypad';
import {
  changeSet,
  currentExerciseId,
  findSet,
  followWeight,
  isDone,
  isForgotten,
  isOver,
  nextSet,
  tickSet,
  totalsOf,
  untickSet,
  type SessionSet,
} from '@/lib/session';
import { formatWeight } from '@/lib/units';
import {
  addToSession,
  changeSession,
  restartSession,
  swapInSession,
  useSession,
} from '@/stores/session';
import { getUnits } from '@/stores/units';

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
  /** When you last said that you are still training */
  keptAt: number;
};

/** What is open on the logger. The numbers themselves are in stores/session.ts, and saved. */
export const useLogger = create<LoggerStore>(() => ({ openId: null, editing: null, keptAt: 0 }));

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

// ───────────────────────── Still training? ─────────────────────────

/** Nothing ticked for a long time, and we didn't ask you about it yet. */
export function seemsForgotten(): boolean {
  const { session } = useSession.getState();
  return session !== null && isForgotten(session, Date.now(), useLogger.getState().keptAt);
}

/** "Yes, still training." We don't ask again for an hour. */
export function keepTraining() {
  const { session } = useSession.getState();
  if (!session) return;
  const now = Date.now();
  useLogger.setState({ keptAt: now });
  // You opened it hours ago and only start now. Else it would count for the day you opened it.
  if (isOver(session, now) && totalsOf(session).done === 0) restartSession();
}

// ───────────────────────── Keypad ─────────────────────────

/** The saved number, as the field shows it */
function textOf(set: SessionSet, field: NumberKind): string {
  if (field === 'reps') return String(set.reps);
  return set.weight === null ? '' : formatWeight(set.weight, getUnits());
}

export function editField(setId: string, field: NumberKind) {
  closeKeypad();
  const set = getSet(setId);
  if (!set) return;
  useLogger.setState({
    editing: { setId, field, text: textOf(set, field), fresh: true, oldWeight: set.weight },
  });
}

/** Every key saves at once, so the number is safe even if you never press Next. */
function showAndSave(editing: Editing, text: string, fresh: boolean) {
  const { setId, field } = editing;
  useLogger.setState({ editing: { ...editing, text, fresh } });
  const value = toValue(text, field, getUnits());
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
  const text = textOf(set, editing.field);
  showAndSave(editing, stepText(text, editing.field, direction, getUnits()), true);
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
