"use client";

import { useSyncExternalStore } from "react";
import {
  devicePreferences,
  type Preferences,
  type Unit,
} from "@/lib/preferences";

const UNIT_KEY = "rising-sun:unit";

// Computed once, and again only after something it depends on changes.
let cached: Preferences | null = null;
// Components using the hook, told about changes made in this tab.
const listeners = new Set<() => void>();

function readStoredUnit(): Unit | null {
  try {
    const value = localStorage.getItem(UNIT_KEY);
    return value === "C" || value === "F" ? value : null;
  } catch {
    return null; // storage unavailable
  }
}

// Stores the chosen unit on top of the device default. Applies right
// away in this tab, and in other tabs via the storage event.
export function setUnitPreference(unit: Unit) {
  try {
    localStorage.setItem(UNIT_KEY, unit);
  } catch {
    // storage unavailable: nothing to remember
  }
  cached = null;
  listeners.forEach((listener) => listener());
}

function subscribe(onChange: () => void) {
  function invalidate() {
    cached = null;
    onChange();
  }
  function onStorage(event: StorageEvent) {
    // key is null when another tab clears all storage
    if (event.key === UNIT_KEY || event.key === null) invalidate();
  }

  listeners.add(onChange);
  window.addEventListener("languagechange", invalidate);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("languagechange", invalidate);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Preferences {
  if (!cached) {
    const device = devicePreferences(
      navigator.language,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
    cached = { ...device, unit: readStoredUnit() ?? device.unit };
  }
  return cached;
}

// Unknown on the server (the page is prerendered at build time).
function getServerSnapshot(): null {
  return null;
}

// The app's unit and clock format: the device defaults, with the unit
// chosen in the ••• menu on top when there is one.
export function usePreferences(): Preferences | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
