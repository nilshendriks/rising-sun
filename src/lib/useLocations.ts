import { locations, type Location } from "@/config/locations";

// The locations to show. Pages get them only through this hook: for now
// it's the config; later a stored list with the config as the default.
export function useLocations(): Location[] {
  return locations;
}
