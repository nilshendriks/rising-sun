"use client";

import { useSyncExternalStore } from "react";
import type { Location } from "@/config/locations";
import {
  getDefaultLocations,
  getLocations,
  subscribeToLocations,
} from "@/lib/locationsStore";

// The locations to show: the user's stored list, or the default list.
// Pages get their locations only through this hook. The server and the
// first client render use the default list (hydration matches); a
// different stored list renders right after.
export function useLocations(): Location[] {
  return useSyncExternalStore(
    subscribeToLocations,
    getLocations,
    getDefaultLocations,
  );
}
