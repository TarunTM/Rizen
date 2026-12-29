import { create } from 'zustand';

import { isDemo } from '@/db/demoMode';
import { hasPlanOrWorkouts } from '@/db/plans';
import { getUser, updateUser } from '@/db/user';

type Welcome = {
  /** The first questions stand in front of the app. */
  open: boolean;
  /** You rather build your own plan: the app opens with the plan builder. With your rest days. */
  building: number[] | null;
};

/** The questions for new people, see app/welcome.tsx. */
export const useWelcome = create<Welcome>(() => ({ open: false, building: null }));

/** Asks them if your account is new. Run this before the app opens. */
export function checkWelcome() {
  // With a plan or a workout you found your way already, for example in an older version.
  if (!isDemo) useWelcome.setState({ open: !getUser().onboarded && !hasPlanOrWorkouts() });
}

/** Only for the demo data: to see them again, from the first one. */
export function showWelcome() {
  updateUser({ goal: null, experience: null });
  useWelcome.setState({ open: true });
}

/** Answered or skipped. They don't come back, also not on another phone. */
export function leaveWelcome({ building = null }: { building?: number[] | null } = {}) {
  updateUser({ onboarded: true });
  useWelcome.setState({ open: false, building });
}

export const forgetBuilding = () => useWelcome.setState({ building: null });
