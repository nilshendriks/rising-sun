// "place": a place the user added (or a default). "current": the
// device's own location (later; can never be removed).
export type LocationKind = "place" | "current";

export interface Location {
  id: string; // "gn-<GeoNames id>", as in search results; also the card's DOM id
  kind: LocationKind;
  name: string;
  region?: string; // for display, e.g. "Limburg" (search results)
  country?: string; // for display, e.g. "Netherlands" (search results)
  lat: number;
  lon: number;
  timeZone: string; // IANA, e.g. "Asia/Tokyo"
}

// The default list, until the user adds or removes a location. Same ids
// and coordinates as GeoNames search results, so searching them finds
// them as already in the list.
export const locations: Location[] = [
  {
    id: "gn-1850147",
    kind: "place",
    name: "Tokyo",
    region: "Tokyo",
    country: "Japan",
    lat: 35.6895,
    lon: 139.69171,
    timeZone: "Asia/Tokyo",
  },
  {
    id: "gn-2759794",
    kind: "place",
    name: "Amsterdam",
    region: "North Holland",
    country: "The Netherlands",
    lat: 52.37403,
    lon: 4.88969,
    timeZone: "Europe/Amsterdam",
  },
];
