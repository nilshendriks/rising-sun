"use client";

import { useSyncExternalStore } from "react";
import type { MyLocationState } from "@/lib/myLocationState";
import {
  getMyLocationState,
  getServerMyLocationState,
  subscribeToMyLocation,
} from "@/lib/myLocationStore";

// My Location's status and (rounded) position. "checking" on the server
// and during hydration.
export function useMyLocation(): MyLocationState {
  return useSyncExternalStore(
    subscribeToMyLocation,
    getMyLocationState,
    getServerMyLocationState,
  );
}
