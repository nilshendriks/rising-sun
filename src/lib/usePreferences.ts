"use client";

import { useSyncExternalStore } from "react";
import { devicePreferences, type Preferences } from "@/lib/preferences";

// Computed once, and again only after the browser language changes.
let cached: Preferences | null = null;

function subscribe(onChange: () => void) {
  function onLanguageChange() {
    cached = null;
    onChange();
  }
  window.addEventListener("languagechange", onLanguageChange);
  return () => window.removeEventListener("languagechange", onLanguageChange);
}

function getSnapshot(): Preferences {
  cached ??= devicePreferences(
    navigator.language,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  return cached;
}

// Unknown on the server (the page is prerendered at build time).
function getServerSnapshot(): null {
  return null;
}

// The app's unit and clock format. For now these are the device
// defaults; stored overrides from settings will be merged in here.
export function usePreferences(): Preferences | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
