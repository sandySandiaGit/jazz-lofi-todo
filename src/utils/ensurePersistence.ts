// Small shared store for the "persistent storage" state, read by React
// through useSyncExternalStore.

type Moment = "load" | "write";

const attempted: Record<Moment, boolean> = { load: false, write: false };
let persisted = false;
const listeners = new Set<() => void>();

function setPersisted(value: boolean) {
  if (value === persisted) return;
  persisted = value;
  listeners.forEach((notify) => notify());
}

export function subscribePersistence(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export function getPersisted() {
  return persisted;
}

/**
 * Re-reads the current state without asking for anything (never shows a
 * prompt). The browser can grant persistence after our first check.
 */
export async function refreshPersisted(): Promise<void> {
  try {
    const value = await navigator.storage?.persisted?.();
    if (value !== undefined) setPersisted(value);
  } catch {
    // keep the last known value
  }
}

/**
 * Reads the persistence state and, if needed, asks the browser for persistent
 * storage, at most once per `moment` and per page load. Never throws.
 */
export async function ensurePersistence(moment: Moment): Promise<boolean> {
  // Fast path: no API call once this moment has been handled.
  if (attempted[moment]) return persisted;
  attempted[moment] = true;

  const storage = typeof navigator !== "undefined" ? navigator.storage : undefined;
  if (!storage?.persisted) return false;

  try {
    if (await storage.persisted()) {
      setPersisted(true);
      return true;
    }
    if (!storage.persist) return false;

    const granted = await storage.persist();
    setPersisted(granted);
    return granted;
  } catch {
    return persisted;
  }
}