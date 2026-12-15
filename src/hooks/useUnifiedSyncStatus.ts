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

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.storage?.persisted) return;

    // Cancellation flag in case the component unmounts while awaiting:
    let cancelled = false;

    const checkAndRequestPersistence = async () => {
      try {
        let persisted = await navigator.storage.persisted();

        // Avoid calling navigator.storage.persist() unnecessarily
        // if the component already unmounted during the first await:
        if (cancelled) return;

        // If installed as a PWA and not yet persistent, ask the browser to grant persistence:
        if (!persisted && isStandalonePwa() && navigator.storage.persist) {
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

    // Called on component unmount:
    return () => {
      cancelled = true;
    };
  }, []);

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

  // beforeunload safeguard when storage isn't guaranteed persistent (e.g., private browsing or storage pressure) 
  // and local writes haven't synced yet:
  const hasUnsyncedRisk = hasPending && (isEffectivelyOffline || isGracePeriodOver) && !isPersisted;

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
  };
}


