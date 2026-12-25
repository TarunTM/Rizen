import { create } from 'zustand';

import {
  deleteWorkout,
  finishWorkout,
  getActiveSession,
  getNextWorkout,
  newId,
  saveSession,
  startWorkout,
  toSessionExercise,
} from '@/db/workouts';
import type { Exercise } from '@/db/schema';
import {
  addExercises,
  addSet,
  DEFAULT_REPS,
  DEFAULT_REST_SEC,
  DEFAULT_SETS,
  emptyWorkoutName,
  endOf,
  findExercise,
  isDone,
  swapExercise,
  type Session,
} from '@/lib/session';

type SessionStore = {
  /** The workout in progress, null if there is none */
  session: Session | null;
  /** The last change is not in the database yet, for example because the phone is full. */
  saveFailed: boolean;
};

/**
 * The workout you are doing, for every screen that shows it. Change it only with the functions
 * below: each of them also saves to the database, so nothing is lost if the app closes.
 */
export const useSession = create<SessionStore>(() => ({ session: null, saveFailed: false }));

/** What the database holds. If saving fails once, the next change saves both. */
let saved: Session | null = null;

function open(session: Session | null) {
  saved = session;
  useSession.setState({ session, saveFailed: false });
}

/** Changes the workout with one of the functions from lib/session.ts, and saves it. */
export function changeSession(change: (session: Session) => Session) {
  const { session } = useSession.getState();
  if (!session || !saved) return;

  const next = change(session);
  if (next === session) return;

  let saveFailed = false;
  try {
    saveSession(saved, next);
    saved = next;
  } catch (error) {
    console.error('Could not save the workout:', error);
    saveFailed = true;
  }
  useSession.setState({ session: next, saveFailed });
}

/** Finds the workout again after the phone closed the app. */
export function restoreSession() {
  open(getActiveSession());
}

/** Starts the next workout of your plan. If one is already running, that one goes on. */
export function startPlanned() {
  if (useSession.getState().session) return;
  const next = getNextWorkout();
  if (!next) return;
  const { id, name, exercises } = next.day;
  open(startWorkout({ planDayId: id, name, isComeback: false, exercises }));
}

export function startEmpty() {
  if (useSession.getState().session) return;
  const name = emptyWorkoutName(new Date());
  open(startWorkout({ planDayId: null, name, isComeback: false, exercises: [] }));
}

export function addOneSet(exerciseId: string) {
  changeSession((session) => addSet(session, exerciseId, newId()));
}

export function addToSession(exercises: Exercise[]) {
  const planned = Array.from({ length: DEFAULT_SETS }, () => ({
    weight: null,
    reps: DEFAULT_REPS,
  }));
  changeSession((session) =>
    addExercises(
      session,
      exercises.map((exercise) =>
        toSessionExercise({ exercise, restSec: DEFAULT_REST_SEC, sets: planned }),
      ),
    ),
  );
}

/** The new exercise gets the sets you had left. Its weight is not the old one's. */
export function swapInSession(exerciseId: string, exercise: Exercise) {
  changeSession((session) => {
    const old = findExercise(session, exerciseId);
    if (!old) return session;
    const left = old.sets.filter((set) => !isDone(set));
    const planned = (left.length > 0 ? left : old.sets).map(({ reps }) => ({ weight: null, reps }));
    return swapExercise(
      session,
      exerciseId,
      toSessionExercise({ exercise, restSec: old.restSec, sets: planned }),
    );
  });
}

/** Ends the workout and returns its id, for the summary. */
export function finishSession(): string | null {
  const { session } = useSession.getState();
  if (!session) return null;
  finishWorkout(session, endOf(session, Date.now()));
  open(null);
  return session.id;
}

export function discardSession() {
  const { session } = useSession.getState();
  if (!session) return;
  deleteWorkout(session.id);
  open(null);
}
