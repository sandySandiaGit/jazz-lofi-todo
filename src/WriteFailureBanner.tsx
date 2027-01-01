import { useSyncExternalStore } from "react";
import {
  dismissWriteFailures,
  getWriteFailureCount,
  subscribeWriteFailures,
} from "./utils/writeFailures";

export function WriteFailureBanner() {
  const failures = useSyncExternalStore(subscribeWriteFailures, getWriteFailureCount, () => 0);

  if (failures === 0) return null;

  return (
    <div
      role="alert"
      className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-50 flex items-start font-bold justify-between gap-3 rounded-xl bg-orange-500 text-white p-3.5 shadow-lg text-xs"
    >
      <p className="leading-relaxed">
        {failures === 1 ? "A change" : `${failures} changes`} could not be saved on this
        device. Please check your storage space and try again.
      </p>
      <button
        type="button"
        onClick={dismissWriteFailures}
        aria-label="Dismiss"
        className="cursor-pointer hover:opacity-80 p-1 -mr-1 -mt-1"
      >
        ✕
      </button>
    </div>
  );
}
