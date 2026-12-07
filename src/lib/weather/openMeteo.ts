import { localTimeToIso, secondsUntilLocalMidnight } from "@/lib/time";
import type { Weather } from "@/lib/weather/types";
import { hasCurrentSunTimes } from "@/lib/weatherFreshness";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const MAX_CACHE_SECONDS = 600;
const MIN_CACHE_SECONDS = 5;

// The parts of the Open-Meteo forecast response we use.
export interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
  };
  daily: {
    sunrise: string[]; // local time without offset, e.g. "2026-11-30T06:31"
    sunset: string[];
  };
}

export async function getWeather(
  lat: number,
  lon: number,
  timeZone: string, // IANA; the daily values follow this zone's days
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,apparent_temperature",
    daily: "sunrise,sunset",
    timezone: timeZone,
    forecast_days: "1",
  });

  const url = `${FORECAST_URL}?${params}`;
  const now = new Date();
  const weather = await fetchWeather(url, timeZone, {
    next: { revalidate: cacheSeconds(now, timeZone) },
  });
  if (hasCurrentSunTimes(weather, now, timeZone)) return weather;

  // Next's data cache is stale-while-revalidate: the first request after
  // the cache time ends still gets the old response (refreshed in the
  // background). Just after local midnight that carries yesterday's
  // sunrise and sunset, so ask once more past the cache.
  return fetchWeather(url, timeZone, { cache: "no-store" });
}

async function fetchWeather(
  url: string,
  timeZone: string,
  init: RequestInit,
): Promise<Weather> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`Open-Meteo request failed: ${response.status}`);
  }
  return toWeather(await response.json(), timeZone);
}

// How long to cache a forecast: 10 minutes, but no longer than until
// the location's next local midnight, when sunrise and sunset change.
export function cacheSeconds(now: Date, timeZone: string): number {
  const untilMidnight = Math.floor(secondsUntilLocalMidnight(now, timeZone));
  return Math.max(
    MIN_CACHE_SECONDS,
    Math.min(MAX_CACHE_SECONDS, untilMidnight),
  );
}

// A forecast response as our Weather: Fahrenheit added, sunrise and
// sunset as ISO 8601 with the offset valid at that moment.
export function toWeather(data: OpenMeteoResponse, timeZone: string): Weather {
  return {
    tempC: data.current.temperature_2m,
    tempF: toFahrenheit(data.current.temperature_2m),
    feelsLikeC: data.current.apparent_temperature,
    feelsLikeF: toFahrenheit(data.current.apparent_temperature),
    sunrise: localTimeToIso(data.daily.sunrise[0], timeZone),
    sunset: localTimeToIso(data.daily.sunset[0], timeZone),
  };
}

function toFahrenheit(celsius: number): number {
  return Math.round(((celsius * 9) / 5 + 32) * 10) / 10;
}
