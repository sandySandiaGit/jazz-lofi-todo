import { useEffect, useState } from "react";
import { useSyncStatus } from "jazz-tools/react";
import { useRealNetworkStatus } from "./useRealNetworkStatus";
import { isStandalonePwa } from "../utils/isStandalonePwa";

export type UnifiedStatus = "online-synced" | "syncing" | "offline-clean" | "offline-pending";

export function useUnifiedSyncStatus(gracePeriodMs = 3000) {

  const { isOnline } = useRealNetworkStatus();
  const sync = useSyncStatus();
  const [isGracePeriodOver, setIsGracePeriodOver] = useState(false);
  const [isPersisted, setIsPersisted] = useState<boolean>(false);
  const isPwa = isStandalonePwa();

  useEffect(() => {
  
    // Only check/request persistence in standalone PWAs: `persisted()` is not a reliable
    // signal in browser tabs (Chrome can report `true` in Incognito windows while still
    // wiping all data on window close => confirmed on Android 15), and results vary by
    // profile/origin. Installed PWAs cannot run in private browsing, making them safe to trust:
    if (!isPwa || typeof navigator === "undefined" || !navigator.storage?.persisted) {
       return;
    }

    // Cancellation flag in case the component unmounts while awaiting:
    let cancelled = false;

    const checkAndRequestPersistence = async () => {
      try {

        // Check whether persistent storage has already been granted for this PWA:
        let persisted = await navigator.storage.persisted();

        // Avoid calling navigator.storage.persist() unnecessarily
        // if the component already unmounted during the first await:
        if (cancelled) return;

        // If not already persisted, ask the browser to grant persistence for this PWA:
        if (!persisted && navigator.storage.persist) {
          persisted = await navigator.storage.persist();
        }

        if (!cancelled) {
          setIsPersisted(persisted);
        }
      } catch {
        if (!cancelled) {
          setIsPersisted(false);
        }
      }
    };

    checkAndRequestPersistence();

    // Cleanup on component unmount (or if `isPwa` changes):
    return () => {
      cancelled = true;
    };
  }, [isPwa]);

  // Considered offline if the anti-lie-fi check fails OR the Jazz WebSocket drops:
  const isEffectivelyOffline = !isOnline || sync.link.state !== "connected";
  const hasPending = sync.pendingUploads > 0;

  useEffect(() => {

    if (!hasPending) {
      setIsGracePeriodOver(false);
      return;
    }

    const startTime = Date.now();

    // Checks if the grace period has already elapsed (e.g., after phone sleep):
    const checkGraceElapsed = () => {
      if (Date.now() - startTime >= gracePeriodMs) {
        setIsGracePeriodOver(true);
      }
    };

    // 1. Standard timer when the app stays active:
    const timer = setTimeout(() => setIsGracePeriodOver(true), gracePeriodMs);

    // 2. Immediate catch-up if the phone wakes up after the grace period expired:
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkGraceElapsed();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [hasPending, gracePeriodMs]);

// Storage is only considered durable when running as an installed PWA with granted persistence
// (`isPersisted` alone is not enough, as regular tabs and private windows may still wipe data):
const hasDurableStorage = isPwa && isPersisted;

// Belt-and-suspenders safeguard: warn before closing when local writes are still
// unsynced (offline or past the grace period) and storage isn't backed by an installed
// PWA with persistent storage (`hasDurableStorage`).
// Trade-off: regular tabs may get a harmless false-negative prompt even though data
// usually survives reload, whereas requiring `isPwa` prevents a dangerous false-positive
// in private browsing (where data is wiped on window close). Note that `beforeunload`
// primarily protects desktop sessions: it is gated behind user-gesture / anti-spam
// policies and is unsupported or skipped on mobile (e.g., iOS Safari or app-switcher close).
const hasUnsyncedRisk = hasPending && (isEffectivelyOffline || isGracePeriodOver) && !hasDurableStorage;

  useEffect(() => {

    if (!hasUnsyncedRisk) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsyncedRisk]);

  // 4 clear states with no duplicates:
  let status: UnifiedStatus = "online-synced";
  if (isEffectivelyOffline && hasPending) {
    status = "offline-pending";
  } else if (isEffectivelyOffline && !hasPending) {
    status = "offline-clean";
  } else if (hasPending && isGracePeriodOver) {
    status = "syncing";
  }

  return {
    status,
    pendingUploads: sync.pendingUploads,
    isPersisted,
    isPwa,
    hasDurableStorage,
  };
}


