import { useState, useEffect } from "react";

// Log only when the situation changes, to avoid one message every 10 seconds:
let lastReport = "";

function report(message: string, online = false): boolean {

  if (message !== lastReport) {
    lastReport = message;
    (online ? console.log : console.warn)(message);
  }
  return online;
}

async function checkRealConnection(timeout = 3000): Promise<boolean> {

  if (!navigator.onLine) return report("Offline (browser reports no network)");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch("/api/status", {
      cache: "no-store",
      signal: controller.signal,
    });

    if (!res.ok) return report(`Backend unreachable (HTTP ${res.status})`);

    // Rejects captive portals and HTML fallback pages returned with a 200 status.
    if (!res.headers.get("content-type")?.includes("application/json")) {
      return report("Unexpected non-JSON response");
    }

    const data = await res.json();
    if (data?.ok !== true) return report("Unexpected status payload");

    return report("We're really online !!!", true);
  } catch (error) {
    return report(
      error instanceof Error && error.name === "AbortError"
        ? "Lie-fi detected (timeout) !"
        : "Offline or network error !"
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export function useRealNetworkStatus() {

  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    let isMounted = true;

    const triggerCheck = async () => {
      // Skip the check in background tabs to avoid useless requests.
      if (document.visibilityState === "hidden") return;

      const result = await checkRealConnection();
      if (isMounted) setIsOnline(result);
    };

    const handleOfflineEvent = () => {
      report("Offline (browser event)");
      if (isMounted) setIsOnline(false);
    };

    // Re-check immediately on phone unlock or tab switch.
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") triggerCheck();
    };

    triggerCheck();
    const intervalId = setInterval(triggerCheck, 10000);

    window.addEventListener("online", triggerCheck);
    window.addEventListener("offline", handleOfflineEvent);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener("online", triggerCheck);
      window.removeEventListener("offline", handleOfflineEvent);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return { isOnline };
}