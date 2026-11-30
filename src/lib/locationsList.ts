import type { Location } from "@/config/locations";

// The rules for the user's list of locations, as pure functions (no
// storage), so they can be tested. locationsStore.ts applies them to
// localStorage.

// A stored list (JSON, or null when nothing is stored) as locations:
// invalid entries and duplicate ids are dropped; the default list when
// nothing valid is left.
export function parseLocations(
  raw: string | null,
  defaults: Location[],
): Location[] {
  if (raw === null) return defaults;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return defaults; // invalid JSON
  }
  if (!Array.isArray(parsed)) return defaults;

  const valid: Location[] = [];
  for (const entry of parsed) {
    const location = toLocation(entry);
    if (location && !valid.some((l) => l.id === location.id)) {
      valid.push(location);
    }
  }
  return valid.length > 0 ? valid : defaults;
}

// The list with the location appended; the same list if its id is
// already there.
export function withLocation(list: Location[], location: Location): Location[] {
  return list.some((l) => l.id === location.id) ? list : [...list, location];
}

// The list without the location, or null when it can't be removed: not
// in the list, the last one, or the device's own location.
export function withoutLocation(
  list: Location[],
  id: string,
): Location[] | null {
  const location = list.find((l) => l.id === id);
  if (!location || location.kind === "current" || list.length <= 1) {
    return null;
  }
  return list.filter((l) => l.id !== id);
}

// A stored entry as a Location, or null if it isn't a valid one.
function toLocation(entry: unknown): Location | null {
  if (typeof entry !== "object" || entry === null) return null;
  const {
    id,
    kind = "place",
    name,
    region,
    country,
    lat,
    lon,
    timeZone,
  } = entry as Record<string, unknown>;

  if (typeof id !== "string" || !/^[a-z0-9-]+$/.test(id)) return null;
  if (kind !== "place" && kind !== "current") return null;
  if (typeof name !== "string" || name.trim() === "") return null;
  if (!isNumberWithin(lat, 90)) return null;
  if (!isNumberWithin(lon, 180)) return null;
  if (typeof timeZone !== "string" || !isTimeZone(timeZone)) return null;

  return {
    id,
    kind,
    name,
    ...(typeof region === "string" && region && { region }),
    ...(typeof country === "string" && country && { country }),
    lat,
    lon,
    timeZone,
  };
}

function isNumberWithin(value: unknown, limit: number): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Math.abs(value) <= limit
  );
}

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
