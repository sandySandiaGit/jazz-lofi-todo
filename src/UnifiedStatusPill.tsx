import { useEffect, useRef, useState, useId } from "react";
import { useUnifiedSyncStatus } from "./hooks/useUnifiedSyncStatus";
import { usePwaInstallPrompt } from "./hooks/usePwaInstallPrompt";

export function UnifiedStatusPill() {

  const { status, pendingUploads, isPwa, hasDurableStorage } = useUnifiedSyncStatus();
  const { canInstall, canPromptNatively, isMacSafari, triggerInstall } = usePwaInstallPrompt();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  
  // Close on outside tap or Escape:
  useEffect(() => {

    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const config = {
    "online-synced": {
      dot: "bg-blue-900",
      label: "Online",
      detail: "Connected. All your tasks are synced.",
    },
    syncing: {
      dot: "bg-amber-400 animate-pulse",
      label: `Sync (${pendingUploads})...`,
      detail: "Connection detected, syncing your changes.",
    },
    "offline-clean": {
      dot: "bg-pink-500",
      label: "Offline",
      detail: "Offline (or unstable network). No pending changes on this device.",
    },
    "offline-pending": {
      dot: "bg-orange-500 animate-pulse",
      label: `Offline (${pendingUploads})`,
      detail: "Changes saved locally. They will be sent as soon as a stable connection is restored.",
    },
  }[status];

  return (
    <div
      ref={containerRef}
      className="relative inline-block"

      // Hover for mouse only: on touch screens, the tap is handled by onClick:
      onPointerEnter={(e) => e.pointerType === "mouse" && setIsOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setIsOpen(false)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={`Sync status: ${config.label}`}
        aria-describedby={isOpen ? tooltipId : undefined}
        className="flex items-center gap-1.5 bg-blue-200 hover:bg-blue-200/70 px-2.5 py-2.5 sm:py-1 rounded-full text-xs font-medium text-blue-600 transition-colors"
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${config.dot}`} />
        <span className="hidden sm:inline">{config.label}</span>
      </button>

      {isOpen && (
        <div
          id={tooltipId}
          role="dialog"
          aria-label="Sync status details"
          className="absolute right-0 top-full z-50 w-72 max-w-[calc(100vw-2rem)] pt-2"
        >
          <div className="p-3 rounded-xl bg-blue-900 text-white text-xs leading-relaxed shadow-lg">
            <p className="font-semibold mb-1">{config.label}</p>
            <p className="text-blue-300">{config.detail}</p>

            {status === "offline-pending" && !hasDurableStorage && (

              <p className="mt-2 pt-2 border-t border-blue-700 text-orange-400 font-bold">
                {isPwa
                  ? "Local storage isn't guaranteed persistent: keep this window open and make sure your device has free space until you're back online."
                  : "Keep this tab open until you're back online. A private window erases unsynced changes when closed, and with low disk space your browser may delete offline data. Installing the app is safer."}
              </p>
            )}

            {status !== "offline-pending" && canInstall && (
              canPromptNatively ? (
                <button
                  type="button"
                  onClick={triggerInstall}
                  className="mt-2 cursor-pointer font-semibold underline underline-offset-2 text-blue-300 hover:text-white">
                  Install the app for safer offline storage
                </button>

              ) : (

                <p className="mt-2 text-blue-300">
                  {isMacSafari
                    ? "Tip: click Share → Add to Dock."
                    : "Tip: tap Share → Add to Home Screen."}
                </p>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}

