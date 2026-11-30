import { describe, expect, it } from "vitest";
import type { Weather } from "@/lib/weather/types";
import {
  hasCurrentSunTimes,
  isWeatherStale,
  WEATHER_MAX_AGE_MS,
} from "@/lib/weatherFreshness";

const zone = "Europe/Amsterdam";
const weather: Weather = {
  tempC: 6,
  tempF: 42.8,
  feelsLikeC: 3,
  feelsLikeF: 37.4,
  sunrise: "2026-11-30T08:26:00+01:00",
  sunset: "2026-11-30T16:31:00+01:00",
};

describe("hasCurrentSunTimes", () => {
  it("is true on the sunrise's local date, false the day after", () => {
    expect(
      hasCurrentSunTimes(weather, new Date("2026-11-30T23:59:00+01:00"), zone),
    ).toBe(true);
    expect(
      hasCurrentSunTimes(weather, new Date("2026-12-01T00:01:00+01:00"), zone),
    ).toBe(false);
  });

  it("accepts polar night, where sunrise is 00:00", () => {
    const polar = { ...weather, sunrise: "2026-11-30T00:00:00+01:00" };
    expect(
      hasCurrentSunTimes(polar, new Date("2026-11-30T12:00:00+01:00"), zone),
    ).toBe(true);
  });
});

describe("isWeatherStale", () => {
  const fetchedAt = Date.parse("2026-11-30T15:00:00+01:00");

  it("is fresh within 10 minutes on the same date", () => {
    const now = new Date(fetchedAt + WEATHER_MAX_AGE_MS - 1000);
    expect(isWeatherStale({ weather, fetchedAt }, now, zone)).toBe(false);
  });

  it("is stale after 10 minutes", () => {
    const now = new Date(fetchedAt + WEATHER_MAX_AGE_MS);
    expect(isWeatherStale({ weather, fetchedAt }, now, zone)).toBe(true);
  });

  it("is stale once the local date has changed, even if recent", () => {
    const lateFetch = Date.parse("2026-11-30T23:58:00+01:00");
    const now = new Date("2026-12-01T00:01:00+01:00");
    expect(isWeatherStale({ weather, fetchedAt: lateFetch }, now, zone)).toBe(
      true,
    );
  });

  it("is stale when fetched today but with yesterday's sun times", () => {
    const justAfterMidnight = Date.parse("2026-12-01T00:02:00+01:00");
    const now = new Date("2026-12-01T00:03:00+01:00");
    expect(
      isWeatherStale({ weather, fetchedAt: justAfterMidnight }, now, zone),
    ).toBe(true);
  });
});
