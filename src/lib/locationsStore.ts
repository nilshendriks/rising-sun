import {
  locations as defaultLocations,
  type Location,
} from "@/config/locations";

const LOCATIONS_KEY = "rising-sun:locations";

// The current list, read once and again only after it changes.
let cached: Location[] | null = null;
// Subscribers, told about changes made in this tab.
const listeners = new Set<() => void>();

// The user's list from localStorage, or the default list when there's
// no stored list or nothing valid in it.
function readStoredLocations(): Location[] {
  try {
    const raw = localStorage.getItem(LOCATIONS_KEY);
    if (raw === null) return defaultLocations;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultLocations;

    const valid: Location[] = [];
    for (const entry of parsed) {
      const location = toLocation(entry);
      if (location && !valid.some((l) => l.id === location.id)) {
        valid.push(location);
      }
    }
    return valid.length > 0 ? valid : defaultLocations;
  } catch {
    return defaultLocations; // storage unavailable or invalid JSON
  }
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

function store(list: Location[]) {
  try {
    localStorage.setItem(LOCATIONS_KEY, JSON.stringify(list));
  } catch {
    // storage unavailable: the change lasts until reload
  }
  cached = list;
  listeners.forEach((listener) => listener());
}

export function getLocations(): Location[] {
  cached ??= readStoredLocations();
  return cached;
}

// On the server (prerender) and during hydration: the default list.
export function getDefaultLocations(): Location[] {
  return defaultLocations;
}

// Appends a location, unless one with the same id is already there.
export function addLocation(location: Location) {
  const list = getLocations();
  if (list.some((l) => l.id === location.id)) return;
  store([...list, location]);
}

// Removes a location, except the last one or the device's own location.
// Returns whether it removed.
export function removeLocation(id: string): boolean {
  const list = getLocations();
  const location = list.find((l) => l.id === id);
  if (!location || location.kind === "current" || list.length <= 1) {
    return false;
  }
  store(list.filter((l) => l.id !== id));
  return true;
}

// Notifies on changes in this tab, and in other tabs via the storage
// event.
export function subscribeToLocations(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    // key is null when another tab clears all storage
    if (event.key === LOCATIONS_KEY || event.key === null) {
      cached = null;
      onChange();
    }
  }

  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}
