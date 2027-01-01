
import { useEffect, useState, useSyncExternalStore } from "react";
import { useSyncStatus } from "jazz-tools/react";
import { useRealNetworkStatus } from "./useRealNetworkStatus";
import { isStandalonePwa, subscribeDisplayMode } from "../utils/isStandalonePwa";
import {
  ensurePersistence,
  getPersisted,
  refreshPersisted,
  subscribePersistence,
} from "../utils/ensurePersistence";

export type UnifiedStatus = "online-synced" | "syncing" | "offline-clean" | "offline-pending";

export function useUnifiedSyncStatus(gracePeriodMs = 3000) {

  const { isOnline } = useRealNetworkStatus();
  const sync = useSyncStatus();
  const [isGracePeriodOver, setIsGracePeriodOver] = useState(false);
  
  // Reactive: on desktop, installing can move the open tab into an app window
  // without reloading the page:
  const isPwa = useSyncExternalStore(subscribeDisplayMode, isStandalonePwa);


  const isPersisted = useSyncExternalStore(subscribePersistence, getPersisted)

  // Considered offline if the anti-lie-fi check fails OR the Jazz connection drops:
  const isEffectivelyOffline = !isOnline || sync.link.state !== "connected";
  const hasPending = sync.pendingUploads > 0;

  // Installed PWA: first persistence request on mount (silent in Chromium):
  // Browser tabs only ask on the first user write (see the CRUD handlers).
  useEffect(() => {
    if (isPwa) void ensurePersistence("load")
  }, [isPwa])

  // Re-read the state right when it matters for the warning (no prompt).
  useEffect(() => {
    void refreshPersisted();
  }, [isPwa, isEffectivelyOffline, hasPending]);

  // Only show "syncing" if changes stay pending longer than the grace period:
  useEffect(() => {

    if (!hasPending) {
      setIsGracePeriodOver(false);
      return;
    }

    const startTime = Date.now();
    const timer = setTimeout(() => setIsGracePeriodOver(true), gracePeriodMs);

    // Catch up immediately if a sleeping phone wakes after the delay expired:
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
  const hasDurableStorage = isPwa && isPersisted;

  // Extra safeguard (belt-and-braces): native prompt before closing while offline
  // with unsynced changes and no durable storage.
  // Trade-off: in regular tabs the prompt may appear although data would usually
  // survive. Trusting persisted() there would silence it in private windows,
  // exactly where data is wiped on close.
  // Note: beforeunload is not a guarantee: browsers may suppress it (as an
  // anti-pop-over/under spam protection), and it often does not fire on mobile.
  // The status pill remains the main safeguard.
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


