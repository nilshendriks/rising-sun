"use client";

import { useSyncExternalStore } from "react";

const MINUTE_MS = 60_000;

// Updates at each minute boundary, and when the page becomes visible
// again (background tabs throttle timers).
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function scheduleNextMinute() {
    timer = setTimeout(
      () => {
        onChange();
        scheduleNextMinute();
      },
      MINUTE_MS - (Date.now() % MINUTE_MS),
    );
  }
  function onVisibilityChange() {
    if (document.visibilityState === "visible") onChange();
  }

  scheduleNextMinute();
  document.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

function getSnapshot(): number {
  return Math.floor(Date.now() / MINUTE_MS);
}

// No clock in the server HTML: pages are prerendered at build time.
function getServerSnapshot(): null {
  return null;
}

// The current time, to the minute; null on the server.
export function useMinute(): Date | null {
  const minute = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return minute === null ? null : new Date(minute * MINUTE_MS);
}
