import {
  locations as defaultLocations,
  type PlaceLocation,
} from "@/config/locations";
import {
  parseLocations,
  withLocation,
  withLocationMoved,
  withoutLocation,
} from "@/lib/locationsList";

const LOCATIONS_KEY = "rising-sun:locations";

// The current list, read once and again only after it changes.
let cached: PlaceLocation[] | null = null;
// Subscribers, told about changes made in this tab.
const listeners = new Set<() => void>();

// The user's list from localStorage, or the default list.
function readStoredLocations(): PlaceLocation[] {
  try {
    return parseLocations(
      localStorage.getItem(LOCATIONS_KEY),
      defaultLocations,
    );
  } catch {
    return defaultLocations; // storage unavailable
  }
}

function store(list: PlaceLocation[]) {
  try {
    localStorage.setItem(LOCATIONS_KEY, JSON.stringify(list));
  } catch {
    // storage unavailable: the change lasts until reload
  }
  cached = list;
  listeners.forEach((listener) => listener());
}

export function getLocations(): PlaceLocation[] {
  cached ??= readStoredLocations();
  return cached;
}

// On the server (prerender) and during hydration: the default list.
export function getDefaultLocations(): PlaceLocation[] {
  return defaultLocations;
}

// Appends a location, unless one with the same id is already there.
export function addLocation(location: PlaceLocation) {
  const list = getLocations();
  const updated = withLocation(list, location);
  if (updated !== list) store(updated);
}

// Moves a place to another position among the places (0 = first).
export function moveLocation(id: string, toIndex: number) {
  const list = getLocations();
  const updated = withLocationMoved(list, id, toIndex);
  if (updated !== list) store(updated);
}

// Removes a place (any, the last one too; never My Location). Returns
// whether it removed.
export function removeLocation(id: string): boolean {
  const updated = withoutLocation(getLocations(), id);
  if (!updated) return false;
  store(updated);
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
