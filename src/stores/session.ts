import { create } from 'zustand';

import {
  createSession,
  deleteWorkout,
  finishWorkout,
  getActiveSession,
  newId,
  saveSession,
  toSessionExercise,
} from '@/db/workouts';
import { updateRewards } from '@/db/rewards';
import type { Exercise } from '@/db/schema';
import { readToday } from '@/db/today';
import { trimForComeback } from '@/lib/comeback';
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
  startAgain,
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

/** Runs a step that writes to the database. If that fails, the workout goes on in memory. */
function trySaving(save: () => void): boolean {
  try {
    save();
    return true;
  } catch (error) {
    console.error('Could not save the workout:', error);
    return false;
  }
}

function saveAndShow(session: Session) {
  const isSaved = trySaving(() => saveSession(saved, session));
  if (isSaved) saved = session;
  useSession.setState({ session, saveFailed: !isSaved });
}

/** Changes the workout with one of the functions from lib/session.ts, and saves it. */
export function changeSession(change: (session: Session) => Session) {
  const { session } = useSession.getState();
  if (!session) return;
  const next = change(session);
  if (next !== session) saveAndShow(next);
}

/** The phone goes to somebody else, and the workout with it. */
export function forgetSession() {
  open(null);
}

/** Finds the workout again after the phone closed the app. */
export function restoreSession() {
  // Android can draw the app anew without closing it. What is in memory is then the newest.
  if (useSession.getState().session) return;
  open(getActiveSession());
}

/**
 * Starts the next workout of your plan, or only the main part of it. If one is already running,
 * that one goes on.
 */
export function startPlanned({ short = false } = {}) {
  if (useSession.getState().session) return;
  const { next, todo } = readToday();
  if (!next) return;
  const { id, name, exercises } = next.day;
  saveAndShow(
    createSession({
      planDayId: id,
      name,
      // Getting back in is what counts, not how long the workout is.
      isComeback: todo === 'comeback',
      exercises: short ? trimForComeback(exercises) : exercises,
    }),
  );
}

export function startEmpty() {
  if (useSession.getState().session) return;
  const isComeback = readToday().todo === 'comeback';
  const name = emptyWorkoutName(new Date());
  saveAndShow(createSession({ planDayId: null, name, isComeback, exercises: [] }));
}

/** You opened the workout hours ago, but only start now. */
export function restartSession() {
  const isComeback = readToday().todo === 'comeback';
  changeSession((session) => startAgain(session, new Date(), isComeback));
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

/** Ends the workout and returns its id, for the summary. Null if it couldn't be saved. */
export function finishSession(): string | null {
  const { session } = useSession.getState();
  if (!session) return null;
  if (!trySaving(() => finishWorkout(session, endOf(session, Date.now())))) {
    useSession.setState({ saveFailed: true });
    return null;
  }
  open(null);
  updateRewards();
  return session.id;
}

/** Deletes the workout. False if that didn't work: then it is still there. */
export function discardSession(): boolean {
  const { session } = useSession.getState();
  if (!session) return true;
  if (!trySaving(() => deleteWorkout(session.id))) {
    useSession.setState({ saveFailed: true });
    return false;
  }
  open(null);
  return true;
}
