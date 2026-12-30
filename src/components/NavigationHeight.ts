import { createContext } from 'react';

/**
 * How much of a tab lies behind the navigation, measured from the bottom of the screen. Null on
 * pages without it. Pages scroll behind the glass, so they need this much room at their end.
 */
export const NavigationHeight = createContext<number | null>(null);
