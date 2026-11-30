import type { Place } from "@/lib/geocoding/types";

// Search results in a more useful order, all kept: places in the
// device's time zone first (a stand-in for "my country" that needs no
// permission), then by population, largest first (unknown counts as 0).
// Ties keep the provider's order.
export function rankPlaces(places: Place[], deviceTimeZone: string): Place[] {
  return [...places].sort(
    (a, b) =>
      Number(b.timeZone === deviceTimeZone) -
        Number(a.timeZone === deviceTimeZone) ||
      (b.population ?? 0) - (a.population ?? 0),
  );
}
