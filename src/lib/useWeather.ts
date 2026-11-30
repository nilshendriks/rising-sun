"use client";

import { useEffect, useState } from "react";
import type { Location } from "@/config/locations";
import type { Weather } from "@/lib/weather/types";

// Fetches the weather for a location from our API route.
export function useWeather(location: Location): {
  weather: Weather | null;
  error: boolean;
} {
  const { name, lat, lon, timeZone } = location;
  const [weather, setWeather] = useState<Weather | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const params = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
          tz: timeZone,
        });
        const response = await fetch(`/api/weather?${params}`);
        if (!response.ok) {
          throw new Error(`Weather request failed: ${response.status}`);
        }
        const data: Weather = await response.json();
        if (!cancelled) setWeather(data);
      } catch (err) {
        console.error(`Error fetching weather for ${name}:`, err);
        if (!cancelled) setError(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [name, lat, lon, timeZone]);

  return { weather, error };
}
