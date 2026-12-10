import { useEffect, useRef, useState } from "react";
import { useUnifiedSyncStatus } from "./hooks/useUnifiedSyncStatus";

function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;

  const isStandaloneDisplay =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches;

  const isIosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

  return isStandaloneDisplay || isIosStandalone;
}

export function UnifiedStatusPill() {

  const { status, pendingUploads } = useUnifiedSyncStatus();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {

    if (!isOpen) return;
    const close = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [isOpen]);

  const config = {
    "online-synced": {
      dot: "bg-blue-900",
      label: "Online",
      detail: "Connected. All your tasks are synced.",
    },
    syncing: {
      dot: "bg-amber-500 animate-pulse",
      label: `Sync (${pendingUploads})...`,
      detail: "Connection detected, syncing your changes.",
    },
    "offline-clean": {
      dot: "bg-pink-500",
      label: "Offline",
      detail: "Offline (or unstable network). Your local data is up to date.",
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
      onMouseEnter={(e) => e.nativeEvent instanceof MouseEvent && setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-1.5 bg-blue-200 hover:bg-blue-200/70 px-2.5 py-2.5 sm:py-1 rounded-full text-xs font-medium text-blue-600 transition-colors"
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${config.dot}`} />
        {/* <span className={status === "offline-pending" || status === "syncing" ? "inline" : "hidden sm:inline"}> */}
        <span className="hidden sm:inline">
          {config.label}
        </span>
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] p-3 rounded-xl bg-blue-900 text-white text-xs leading-relaxed shadow-lg z-50"
        >
          <p className="font-semibold mb-1">{config.label}</p>
          <p className="text-blue-300">{config.detail}</p>

          {status === "offline-pending" && !isStandalonePwa() && (
            <p className="mt-2 pt-2 border-t border-blue-700 text-orange-300 font-medium">
              Keep this tab open until you&apos;re back online if you&apos;re in private browsing or using temporary storage.
            </p>
          )}
        </div>
      )}
    </div>
  );
}