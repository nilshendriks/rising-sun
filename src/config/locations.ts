// "place": a place the user added (or a default). "current": the
// device's own location (later; can never be removed).
export type LocationKind = "place" | "current";

export interface Location {
  id: string; // URL-safe slug, e.g. "tokyo"; also the card's DOM id
  kind: LocationKind;
  name: string;
  region?: string; // for display, e.g. "Limburg" (search results)
  country?: string; // for display, e.g. "Netherlands" (search results)
  lat: number;
  lon: number;
  timeZone: string; // IANA, e.g. "Asia/Tokyo"
}

// The default list, until the user adds or removes a location.
export const locations: Location[] = [
  {
    id: "tokyo",
    kind: "place",
    name: "Tokyo",
    lat: 35.69,
    lon: 139.69,
    timeZone: "Asia/Tokyo",
  },
  {
    id: "amsterdam",
    kind: "place",
    name: "Amsterdam",
    lat: 52.37,
    lon: 4.89,
    timeZone: "Europe/Amsterdam",
  },
];
