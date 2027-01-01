// Tiny shared store: how many local writes could not be confirmed.
// Read by the UI through useSyncExternalStore.

let failureCount = 0;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

export function reportWriteFailure() {
  failureCount += 1;
  notify();
}

export function dismissWriteFailures() {
  if (failureCount === 0) return;
  failureCount = 0;
  notify();
}

export function subscribeWriteFailures(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getWriteFailureCount() {
  return failureCount;
}
