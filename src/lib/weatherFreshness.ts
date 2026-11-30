import { isSameLocalDate } from "@/lib/time";
import type { Weather } from "@/lib/weather/types";

// After this, a fetched result is still shown but fetched again.
export const WEATHER_MAX_AGE_MS = 10 * 60_000;

// Whether the sun times are for the location's current local date. Just
// after local midnight, cached data can still carry yesterday's.
export function hasCurrentSunTimes(
  weather: Weather,
  now: Date,
  timeZone: string,
): boolean {
  return isSameLocalDate(new Date(weather.sunrise), now, timeZone);
}

// Whether a fetched result should be fetched again: older than 10
// minutes, fetched on an earlier local date, or with sun times that
// aren't for today.
export function isWeatherStale(
  entry: { weather: Weather; fetchedAt: number },
  now: Date,
  timeZone: string,
): boolean {
  return (
    now.getTime() - entry.fetchedAt >= WEATHER_MAX_AGE_MS ||
    !isSameLocalDate(new Date(entry.fetchedAt), now, timeZone) ||
    !hasCurrentSunTimes(entry.weather, now, timeZone)
  );
}
