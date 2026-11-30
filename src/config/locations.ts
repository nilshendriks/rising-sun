interface LocationBase {
  id: string; // also the card's DOM id
  name: string;
  region?: string; // for display, e.g. "Limburg" (search results)
  country?: string; // for display, e.g. "Netherlands" (search results)
  timeZone: string; // IANA, e.g. "Asia/Tokyo"
}

// A place in the user's list (or a default). id: "gn-<GeoNames id>", as
// in search results.
export interface PlaceLocation extends LocationBase {
  kind: "place";
  lat: number;
  lon: number;
}

// My Location: the device's own position, never removable and not
// stored in the list. id "current"; coordinates (rounded) only once
// known, otherwise its card and row invite the user to share it.
export interface CurrentLocation extends LocationBase {
  kind: "current";
  lat?: number;
  lon?: number;
}

export type Location = PlaceLocation | CurrentLocation;

// The default places, until the user adds or removes one. My Location
// isn't in this list: useLocations() puts it in front. Same ids
// and coordinates as GeoNames search results, so searching them finds
// them as already in the list.
export const locations: PlaceLocation[] = [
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
];
