
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSyncStatus } from "jazz-tools/react";
import { useRealNetworkStatus } from "./useRealNetworkStatus";
import { isStandalonePwa } from "../utils/isStandalonePwa";
import { ensurePersistence, getPersisted, subscribePersistence } from "../utils/ensurePersistence";

export type UnifiedStatus = "online-synced" | "syncing" | "offline-clean" | "offline-pending";

export function useUnifiedSyncStatus(gracePeriodMs = 3000) {

  const { isOnline } = useRealNetworkStatus();
  const sync = useSyncStatus();
  const [isGracePeriodOver, setIsGracePeriodOver] = useState(false);
  const [isPwa] = useState(isStandalonePwa)  // evaluated once
  const isPersisted = useSyncExternalStore(subscribePersistence, getPersisted)

  // Considered offline if the anti-lie-fi check fails OR the Jazz connection drops:
  const isEffectivelyOffline = !isOnline || sync.link.state !== "connected";
  const hasPending = sync.pendingUploads > 0;

  // Installed PWA: first persistence request on mount (silent in Chromium):
  // Browser tabs only ask on the first user write (see the CRUD handlers).
  useEffect(() => {
    if (isPwa) void ensurePersistence("load")
  }, [isPwa])

  // Only show "syncing" if changes stay pending longer than the grace period:
  useEffect(() => {

    if (!hasPending) {
      setIsGracePeriodOver(false);
      return;
    }

    const startTime = Date.now();
    const timer = setTimeout(() => setIsGracePeriodOver(true), gracePeriodMs);

    // Catch up immediately if a sleeping phone wakes after the delay expired.
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && Date.now() - startTime >= gracePeriodMs) {
        setIsGracePeriodOver(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [hasPending, gracePeriodMs]);

  // Storage is only trusted for an installed PWA with granted persistence.
  // persisted() alone is not enough: Chrome reported true in a private tab.
  // and although in regular tabs data would usually survive, Chrome reported false! ==========> ASK !!!!!!!!!!!!!
  // peut-être que c'est parce que l'app n'était pas encore considérée comme importante ou ... voir web.dev
  const hasDurableStorage = isPwa && isPersisted;

  // Extra safeguard: native prompt before closing while offline with unsynced
  // changes and no durable storage.
  // Trade-off: in regular tabs the prompt may appear although data would usually
  // survive. Trusting persisted() there would silence it in private windows,
  // exactly where data is wiped on close.
  // `beforeunload` is not guaranteed: browsers may suppress it, and it often ==> predre phrase de Joe (anti-spam)
  // does not fire on mobile. The status pill remains the main safeguard.
  const hasUnsyncedRisk = hasPending && isEffectivelyOffline && !hasDurableStorage

  useEffect(() => {

    if (!hasUnsyncedRisk) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "" // legacy browsers
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsyncedRisk]);

  let status: UnifiedStatus = "online-synced";
  if (isEffectivelyOffline) {
    status = hasPending ? "offline-pending" : "offline-clean";
  } else if (hasPending && isGracePeriodOver) {
    status = "syncing";
  }

  return {
    status,
    pendingUploads: sync.pendingUploads,
    isPwa,
    hasDurableStorage,
  };
}


