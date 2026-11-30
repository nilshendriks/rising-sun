"use client";

import { useSyncExternalStore } from "react";
import {
  devicePreferences,
  type HourCycle,
  type Preferences,
  type Unit,
} from "@/lib/preferences";

const UNIT_KEY = "rising-sun:unit";
const HOUR_CYCLE_KEY = "rising-sun:hourCycle";

// Computed once, and again only after something it depends on changes.
let cached: Preferences | null = null;
// Components using the hook, told about changes made in this tab.
const listeners = new Set<() => void>();

// A stored choice, or null when there's none (or it isn't valid).
function readStored<T extends string>(key: string, valid: T[]): T | null {
  try {
    const value = localStorage.getItem(key);
    return valid.find((option) => option === value) ?? null;
  } catch {
    return null; // storage unavailable
  }
}

// Stores a choice on top of the device default. Applies right away in
// this tab, and in other tabs via the storage event.
function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage unavailable: nothing to remember
  }
  cached = null;
  listeners.forEach((listener) => listener());
}

export function setUnitPreference(unit: Unit) {
  store(UNIT_KEY, unit);
}

export function setHourCyclePreference(hourCycle: HourCycle) {
  store(HOUR_CYCLE_KEY, hourCycle);
}

function subscribe(onChange: () => void) {
  function invalidate() {
    cached = null;
    onChange();
  }
  function onStorage(event: StorageEvent) {
    // key is null when another tab clears all storage
    if (
      event.key === UNIT_KEY ||
      event.key === HOUR_CYCLE_KEY ||
      event.key === null
    ) {
      invalidate();
    }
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
    cached = {
      unit: readStored<Unit>(UNIT_KEY, ["C", "F"]) ?? device.unit,
      hourCycle:
        readStored<HourCycle>(HOUR_CYCLE_KEY, ["h12", "h23"]) ??
        device.hourCycle,
    };
  }
  return cached;
}

// Unknown on the server (the page is prerendered at build time).
function getServerSnapshot(): null {
  return null;
}

// The app's unit and clock format: the device defaults, with the
// choices made in the ••• menu on top when there are any.
export function usePreferences(): Preferences | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
