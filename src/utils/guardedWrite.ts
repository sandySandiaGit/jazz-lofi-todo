import { ensurePersistence } from "./ensurePersistence";
import { reportWriteFailure } from "./writeFailures";

// Shape of the object returned by Jazz writes (duck-typed on purpose, so this
// file does not depend on Jazz types that may change between versions).
type WaitableWrite = {
  wait: (options: { tier: "local" }) => unknown;
};

function isWaitable(value: unknown): value is WaitableWrite {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { wait?: unknown }).wait === "function"
  );
}

async function confirmLocalWrite(write: WaitableWrite) {
  try {
    await write.wait({ tier: "local" });
    // throw new Error("test"); 
  } catch (error) {
    console.error("[write] local persistence failed", error);
    reportWriteFailure();
  }
}

/**
 * Single entry point for every local write (insert, update, delete).
 *
 * 1. Asks the browser for persistent storage, at most once per page load.
 *    The call is synchronous up to the first `await` inside ensurePersistence,
 *    so it stays inside the user gesture.
 * 2. Runs the write and returns its result untouched.
 * 3. In the background, checks that the write reached local persistence and
 *    reports a failure to the UI otherwise.
 */
export function guardedWrite<T>(write: () => T): T {
  void ensurePersistence("write");

  const result = write();
  if (isWaitable(result)) void confirmLocalWrite(result);

  return result;
}

