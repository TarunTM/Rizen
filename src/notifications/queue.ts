/** One after the other. Otherwise "stop" could overtake the "start" right before it. */
let queue: Promise<unknown> = Promise.resolve();

export function inOrder(step: () => Promise<unknown>) {
  queue = queue
    .then(step)
    // The app works without notifications, so this is no reason to stop.
    .catch((error: unknown) => console.warn('Notifications:', error));
}
