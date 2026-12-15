
import { useState, useEffect } from "react";

export function useRealNetworkStatus() {

  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  const checkRealConnection = async (timeout = 3000): Promise<boolean> => {

    if (!navigator.onLine) {
      return false;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {

      const res = await fetch("/api/status", {
        method: "GET",
        cache: "no-store",
        signal: controller.signal,
      });

      if (!res.ok) return false;

      // Verify JSON content-type and payload (data.ok === true) to reject captive portals
      // or HTML fallback pages that return a 200 status code:
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        return false;
      }

      const data = await res.json();
      if (data?.ok !== true) {
        return false;
      }

      console.log("We're really online !!!");

      return true;

    } catch (error: any) {

      if (error.name === 'AbortError') {
        console.warn("Lie-fi detected (timeout) !");
      } else {
        console.warn("Offline or network error !");
      }
      return false;

    } finally {
      clearTimeout(timeoutId);
    }
  };

  useEffect(() => {

    let isMounted = true;

    const triggerCheck = async () => {

      // Mobile optimization:
      // Skip the check if the document is hidden 
      // (to avoid unnecessary network requests in background tabs):
      if (document.visibilityState === "hidden") return;

      const result = await checkRealConnection();
      if (isMounted) {
        setIsOnline(result);
      }
    };

    // 1. Immediate check on mount:
    triggerCheck();

    // 2. Periodic check every 10 seconds:
    // (Note: This interval will be cleared on unmount to avoid memory leaks)
    const intervalId = setInterval(triggerCheck, 10000);

    // 3. Native browser network events:
    const handleOnlineEvent = () => triggerCheck();
    const handleOfflineEvent = () => {
      if (isMounted) setIsOnline(false);
    };

    // 4. Immediate wake-up on phone unlock or tab switch:
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        triggerCheck();
      }
    };

    window.addEventListener("online", handleOnlineEvent);
    window.addEventListener("offline", handleOfflineEvent);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
      window.removeEventListener("online", handleOnlineEvent);
      window.removeEventListener("offline", handleOfflineEvent);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return { isOnline };

}