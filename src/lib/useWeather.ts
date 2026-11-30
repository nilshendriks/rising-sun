"use client";

import { useEffect, useState } from "react";
import type { Location } from "@/config/locations";
import type { Weather } from "@/lib/weather/types";

// After this, a cached result is still shown but refetched.
const MAX_AGE_MS = 10 * 60_000;

// The last result per location, for this visit (a reload clears it),
// so cards and rows that mount again show it without a loading state.
const cache = new Map<string, { weather: Weather; fetchedAt: number }>();

// Fetches the weather for a location from our API route.
export function useWeather(location: Location): {
  weather: Weather | null;
  error: boolean;
} {
  const { name, lat, lon, timeZone } = location;
  const query = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    tz: timeZone,
  }).toString();

  // Empty on the server and the first client render, so hydration
  // matches; filled straight away when mounting again later.
  const [weather, setWeather] = useState<Weather | null>(
    () => cache.get(query)?.weather ?? null,
  );
  const [error, setError] = useState(false);

  useEffect(() => {
    const cached = cache.get(query);
    if (cached && Date.now() - cached.fetchedAt < MAX_AGE_MS) return;

    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/weather?${query}`);
        if (!response.ok) {
          throw new Error(`Weather request failed: ${response.status}`);
        }
        const data: Weather = await response.json();
        cache.set(query, { weather: data, fetchedAt: Date.now() });
        if (!cancelled) {
          setWeather(data);
          setError(false);
        }
      } catch (err) {
        console.error(`Error fetching weather for ${name}:`, err);
        // A cached result stays on screen; only report an error without one.
        if (!cancelled && !cache.has(query)) setError(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [name, query]);

  return { weather, error };
}
