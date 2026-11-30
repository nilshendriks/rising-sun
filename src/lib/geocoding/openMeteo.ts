import type { Place } from "@/lib/geocoding/types";

const SEARCH_URL = "https://geocoding-api.open-meteo.com/v1/search";
const CACHE_SECONDS = 24 * 60 * 60; // place data hardly changes
const MAX_RESULTS = 8;

// The parts of the Open-Meteo geocoding response we use. Without
// matches, `results` is missing.
export interface OpenMeteoGeocodingResponse {
  results?: {
    id: number; // GeoNames id
    name: string;
    latitude: number;
    longitude: number;
    timezone?: string;
    admin1?: string;
    country?: string;
    population?: number;
  }[];
}

export async function searchPlaces(query: string): Promise<Place[]> {
  const params = new URLSearchParams({
    name: query,
    count: String(MAX_RESULTS),
    language: "en",
    format: "json",
  });

  const response = await fetch(`${SEARCH_URL}?${params}`, {
    next: { revalidate: CACHE_SECONDS },
  });
  if (!response.ok) {
    throw new Error(`Open-Meteo geocoding failed: ${response.status}`);
  }
  return toPlaces(await response.json());
}

// A geocoding response as our places; results without a time zone are
// dropped (we can't show their time).
export function toPlaces(data: OpenMeteoGeocodingResponse): Place[] {
  return (data.results ?? []).flatMap((result) =>
    result.timezone
      ? [
          {
            id: `gn-${result.id}`,
            name: result.name,
            ...(result.admin1 && { region: result.admin1 }),
            ...(result.country && { country: result.country }),
            lat: result.latitude,
            lon: result.longitude,
            timeZone: result.timezone,
            ...(result.population && { population: result.population }),
          },
        ]
      : [],
  );
}
