// My Location: the state and its rules as pure functions, so they can be
// tested. myLocationStore.ts runs them in the browser.

export type MyLocationStatus =
  | "checking" // before the permission state is known
  | "idle" // not asked yet: show the invitation
  | "locating" // asked, waiting for a position
  | "ready" // a position (possibly the last known one)
  | "denied" // the user (or a setting) refused
  | "unavailable"; // error, timeout or unsupported

// A device position, rounded (~1 km), and when it was taken.
export interface MyPosition {
  lat: number;
  lon: number;
  updatedAt: number; // ms since epoch
}

export interface MyLocationState {
  status: MyLocationStatus;
  position: MyPosition | null;
}

// After this, a new position is fetched when the app is opened again.
export const POSITION_MAX_AGE_MS = 15 * 60_000;

// Rounded to 2 decimals (~1 km), for privacy: nothing more precise is
// used or stored.
export function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100 || 0; // no -0
}

export function shouldRefreshPosition(
  lastUpdated: number,
  now: number,
): boolean {
  return now - lastUpdated >= POSITION_MAX_AGE_MS;
}

// A stored position (JSON, or null when nothing is stored), or null if
// it isn't a valid one.
export function parseStoredPosition(raw: string | null): MyPosition | null {
  if (raw === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) return null;
  const { lat, lon, updatedAt } = parsed as Record<string, unknown>;
  if (!isNumberWithin(lat, 90) || !isNumberWithin(lon, 180)) return null;
  if (typeof updatedAt !== "number" || !Number.isFinite(updatedAt)) {
    return null;
  }
  return { lat: roundCoordinate(lat), lon: roundCoordinate(lon), updatedAt };
}

function isNumberWithin(value: unknown, limit: number): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Math.abs(value) <= limit
  );
}
