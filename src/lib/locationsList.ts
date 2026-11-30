import type { Location } from "@/config/locations";

// The rules for the user's list of locations, as pure functions (no
// storage), so they can be tested. locationsStore.ts applies them to
// localStorage.

// A stored list (JSON, or null when nothing is stored) as places:
// invalid entries, duplicate ids and "current" entries (My Location isn't
// stored in the list) are dropped. An empty list is a valid choice (all
// places removed); invalid data falls back to the default list.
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
  if (parsed.length === 0) return []; // all places removed

  const valid: Location[] = [];
  for (const entry of parsed) {
    const location = toLocation(entry);
    if (
      location &&
      location.kind === "place" &&
      !valid.some((l) => l.id === location.id)
    ) {
      valid.push(location);
    }
  }
  // Entries, but none usable: treat as invalid data.
  return valid.length > 0 ? valid : defaults;
}

// The list with the location appended; the same list if its id is
// already there.
export function withLocation(list: Location[], location: Location): Location[] {
  return list.some((l) => l.id === location.id) ? list : [...list, location];
}

// The list without the location, or null when it can't be removed: not
// in the list, or the device's own location. Every place can be
// removed, the last one too (My Location is always there).
export function withoutLocation(
  list: Location[],
  id: string,
): Location[] | null {
  const location = list.find((l) => l.id === id);
  if (!location || location.kind === "current") {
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
