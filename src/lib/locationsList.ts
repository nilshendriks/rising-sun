import type { Location, PlaceLocation } from "@/config/locations";

// The rules for the user's list of locations, as pure functions (no
// storage), so they can be tested. locationsStore.ts applies them to
// localStorage.

// A stored list (JSON, or null when nothing is stored) as places:
// invalid entries, duplicate ids and "current" entries (My Location isn't
// stored in the list) are dropped. An empty list is a valid choice (all
// places removed); invalid data falls back to the default list.
export function parseLocations(
  raw: string | null,
  defaults: PlaceLocation[],
): PlaceLocation[] {
  if (raw === null) return defaults;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return defaults; // invalid JSON
  }
  if (!Array.isArray(parsed)) return defaults;
  if (parsed.length === 0) return []; // all places removed

  const valid: PlaceLocation[] = [];
  for (const entry of parsed) {
    const location = toPlace(entry);
    if (location && !valid.some((l) => l.id === location.id)) {
      valid.push(location);
    }
  }
  // Entries, but none usable: treat as invalid data.
  return valid.length > 0 ? valid : defaults;
}

// The list with the location appended; the same list if its id is
// already there.
export function withLocation<T extends Location>(list: T[], location: T): T[] {
  return list.some((l) => l.id === location.id) ? list : [...list, location];
}

// The list without the location, or null when it can't be removed: not
// in the list, or the device's own location. Every place can be
// removed, the last one too (My Location is always there).
export function withoutLocation<T extends Location>(
  list: T[],
  id: string,
): T[] | null {
  const location = list.find((l) => l.id === id);
  if (!location || location.kind === "current") {
    return null;
  }
  return list.filter((l) => l.id !== id);
}

// The list with a place moved to another position (0 = first place);
// the same list for an unknown id or an index outside the list.
export function withLocationMoved<T extends Location>(
  list: T[],
  id: string,
  toIndex: number,
): T[] {
  const fromIndex = list.findIndex((l) => l.id === id);
  if (
    fromIndex === -1 ||
    !Number.isInteger(toIndex) ||
    toIndex < 0 ||
    toIndex >= list.length ||
    toIndex === fromIndex
  ) {
    return list;
  }
  const moved = list.filter((l) => l.id !== id);
  moved.splice(toIndex, 0, list[fromIndex]);
  return moved;
}

// A stored entry as a place, or null if it isn't a valid one (or is a
// "current" entry, which doesn't belong in the list).
function toPlace(entry: unknown): PlaceLocation | null {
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
  if (kind !== "place") return null;
  if (typeof name !== "string" || name.trim() === "") return null;
  if (!isNumberWithin(lat, 90)) return null;
  if (!isNumberWithin(lon, 180)) return null;
  if (typeof timeZone !== "string" || !isTimeZone(timeZone)) return null;

  return {
    id,
    kind: "place",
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
