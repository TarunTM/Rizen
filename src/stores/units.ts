import { create } from 'zustand';

import { getUser, updateUser } from '@/db/user';
import type { Units } from '@/lib/units';

/** A store, so a change in the settings reaches every open page at once. */
const useUnitsStore = create<{ units: Units }>(() => ({ units: 'kg' }));

/** Kilos or pounds: hand this to the functions in lib/units.ts and lib/sets.ts. */
export function useUnits(): Units {
  return useUnitsStore((state) => state.units);
}

/** The same outside a component */
export function getUnits(): Units {
  return useUnitsStore.getState().units;
}

/** Reads your choice when the app opens. */
export function restoreUnits() {
  useUnitsStore.setState({ units: getUser().units });
}

export function changeUnits(units: Units) {
  updateUser({ units });
  useUnitsStore.setState({ units });
}
