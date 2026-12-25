const APP_DISPLAY_MODES = ["standalone", "minimal-ui", "window-controls-overlay"];

export function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;

  const isStandaloneDisplay = APP_DISPLAY_MODES.some(
    (mode) => window.matchMedia(`(display-mode: ${mode})`).matches
  );

  const isIosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

  return isStandaloneDisplay || isIosStandalone;
}

// Notifies when the display mode changes (e.g. a tab becoming an app window).
export function subscribeDisplayMode(notify: () => void) {
  const queries = APP_DISPLAY_MODES.map((mode) => window.matchMedia(`(display-mode: ${mode})`));
  queries.forEach((query) => query.addEventListener("change", notify));
  return () => queries.forEach((query) => query.removeEventListener("change", notify));
}
