import { useSyncStatus } from "jazz-tools/react";
import { usePwaInstallPrompt } from "./hooks/usePwaInstallPrompt";


export function PwaInstallBanner() {

  const { canShowBanner, canPromptNatively, isMacSafari, triggerInstall, dismiss } = usePwaInstallPrompt();
  const { pendingUploads } = useSyncStatus();

  if (!canShowBanner) return null;

  const baseInstruction = isMacSafari
    ? 'Click Share (square with arrow) or File, then "Add to Dock" for safer offline storage.'
    : 'Tap Share (square with arrow), then "Add to Home Screen" for safer offline storage.';

  const syncWarning =
    pendingUploads > 0
      ? " Sync your changes first: unsynced browser data doesn't carry over to the installed app."
      : "";

  return (
    <div
      role="region"
      aria-label="Install the app"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm z-40 rounded-xl bg-blue-900 text-white p-3.5 shadow-lg border border-blue-700 text-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-white">Install the app for safer offline use</p>
          <p className="mt-1 text-blue-200 leading-relaxed">
            {canPromptNatively
              ? "Installed apps get safer offline storage and open like any other app."
              : `${baseInstruction}${syncWarning}`
            }
          </p>
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Close install banner"
          className="text-blue-300 cursor-pointer hover:text-white p-1 -mr-1 -mt-1"
        >
          ✕
        </button>
      </div>

      {canPromptNatively && (
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={dismiss}
            className="px-2.5 py-1.5 cursor-pointer rounded-lg text-blue-200 hover:text-white transition-colors"
          >
            Not now
          </button>
          <button
            type="button"
            onClick={triggerInstall}
            className="px-3 py-1.5 cursor-pointer rounded-lg bg-blue-500 hover:bg-blue-400 text-white font-semibold transition-colors"
          >
            Install app
          </button>
        </div>
      )}
    </div>
  );
}