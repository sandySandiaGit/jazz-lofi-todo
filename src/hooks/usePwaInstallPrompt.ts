import { useState, useSyncExternalStore } from "react";
import { isStandalonePwa } from "../utils/isStandalonePwa";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "pwa-install-banner-dismissed-at";
const DISMISS_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Captured at module load so the event is never missed before React mounts:
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function setDeferredPrompt(prompt: BeforeInstallPromptEvent | null) {

  deferredPrompt = prompt;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {

  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

const getDeferredPrompt = () => deferredPrompt;

if (typeof window !== "undefined") {

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    setDeferredPrompt(e as BeforeInstallPromptEvent);
  });

  window.addEventListener("appinstalled", () => setDeferredPrompt(null));
}

function wasRecentlyDismissed(): boolean {

  try {
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY));

    return dismissedAt > 0 && Date.now() - dismissedAt < DISMISS_DURATION_MS;

  } catch {
    return false; // storage unavailable
  }
}

function detectIos(): boolean {

  if (typeof navigator === "undefined") return false;

  const ua = navigator.userAgent;

  if (/Windows|Linux|Android/.test(ua)) return false;

  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

function detectMacSafari(): boolean {

  if (typeof navigator === "undefined") return false;

  const ua = navigator.userAgent;

  // Exclude iOS/iPadOS (handled by detectIos) and non-macOS platforms:
  if (detectIos() || !/Macintosh/.test(ua)) return false;

  // Safari includes "Safari/" in its UA, while Chromium-based browsers and Firefox include their own tokens:
  return /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\/|OPR\/|Firefox\/|FxiOS|CriOS/.test(ua);
}

export function usePwaInstallPrompt() {

  const prompt = useSyncExternalStore(subscribe, getDeferredPrompt, () => null);
  const [isDismissed, setIsDismissed] = useState(wasRecentlyDismissed);

  const isIos = detectIos();
  const isMacSafari = detectMacSafari();
  const canPromptNatively = prompt !== null;

  // True on Chromium (Android/Desktop), iOS/iPadOS, and macOS Safari;
  // Automatically false on Firefox Desktop (where none of these conditions match):
  const canInstall = !isStandalonePwa() && (canPromptNatively || isIos || isMacSafari);
  const canShowBanner = canInstall && !isDismissed;

  const triggerInstall = async () => {

    const current = deferredPrompt;

    if (!current) return;

    // The event can only be used once, whatever the user answers:
    setDeferredPrompt(null);

    try {

      await current.prompt(); // no await before this: keeps the user gesture
      await current.userChoice;

    } catch {
      // already used or blocked by the browser
    }
  };

  const dismiss = () => {

    setIsDismissed(true);

    try {

      localStorage.setItem(DISMISS_KEY, String(Date.now()));

    } catch {
      // storage unavailable: dismissed for this session only
    }
  };


  return {
    canShowBanner,
    canInstall,
    canPromptNatively,
    isIos,
    isMacSafari,
    triggerInstall,
    dismiss,
  };
}