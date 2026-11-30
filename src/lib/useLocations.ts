"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { CurrentLocation, Location } from "@/config/locations";
import {
  getDefaultLocations,
  getLocations,
  subscribeToLocations,
} from "@/lib/locationsStore";
import { useMyLocation } from "@/lib/useMyLocation";

// The locations to show: My Location first (always there, not stored),
// then the user's places (stored, or the default list). Pages get their
// locations only through this hook. The server and the first client
// render use the default places and My Location without a position
// (hydration matches); the real ones render right after.
export function useLocations(): Location[] {
  const places = useSyncExternalStore(
    subscribeToLocations,
    getLocations,
    getDefaultLocations,
  );
  const { status, position } = useMyLocation();

  return useMemo(() => {
    const myLocation: CurrentLocation = {
      id: "current",
      kind: "current",
      name: "My Location",
      // You're there: the device's own zone, which phones update when
      // travelling.
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      ...(status === "ready" &&
        position && { lat: position.lat, lon: position.lon }),
    };
    return [myLocation, ...places];
  }, [places, status, position]);
}
