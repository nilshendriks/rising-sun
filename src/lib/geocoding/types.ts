// A search result: a place that can be added as a location.
export interface Place {
  id: string; // "gn-<GeoNames id>"
  name: string;
  region?: string; // first-level region, e.g. "Limburg"
  country?: string;
  lat: number;
  lon: number;
  timeZone: string; // IANA
  population?: number; // for ranking results; not kept when added
}
