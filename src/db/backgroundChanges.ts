const listeners = new Set<() => void>();

/** Something was saved that no tap on this page did, such as the steps your phone counted. */
export function announceBackgroundChange() {
  listeners.forEach((listener) => listener());
}

/** Returns a function that stops listening. */
export function onBackgroundChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
