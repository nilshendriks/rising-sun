import { describe, expect, it } from "vitest";
import {
  cacheSeconds,
  toWeather,
  type OpenMeteoResponse,
} from "@/lib/weather/openMeteo";

// Trimmed from a real forecast response (timezone=Europe/Amsterdam).
const sample: OpenMeteoResponse = {
  current: { temperature_2m: 6.1, apparent_temperature: 2.5 },
  daily: { sunrise: ["2026-11-30T08:26"], sunset: ["2026-11-30T16:31"] },
};

describe("toWeather", () => {
  it("turns a forecast response into our Weather shape", () => {
    expect(toWeather(sample, "Europe/Amsterdam")).toEqual({
      tempC: 6.1,
      tempF: 43, // 42.98, one decimal
      feelsLikeC: 2.5,
      feelsLikeF: 36.5,
      sunrise: "2026-11-30T08:26:00+01:00",
      sunset: "2026-11-30T16:31:00+01:00",
    });
  });

  it("gives sun times the offset of that day (daylight saving)", () => {
    const summer = {
      ...sample,
      daily: { sunrise: ["2027-03-28T07:10"], sunset: ["2027-03-28T19:59"] },
    };
    const weather = toWeather(summer, "Europe/Amsterdam");
    expect(weather.sunrise).toBe("2027-03-28T07:10:00+02:00");
    expect(weather.sunset).toBe("2027-03-28T19:59:00+02:00");
  });
});

describe("cacheSeconds", () => {
  const zone = "Europe/Amsterdam";

  it("is 10 minutes during the day", () => {
    expect(cacheSeconds(new Date("2026-11-30T15:00:00+01:00"), zone)).toBe(600);
  });

  it("ends at local midnight", () => {
    expect(cacheSeconds(new Date("2026-11-30T23:55:00+01:00"), zone)).toBe(300);
  });

  it("is at least a few seconds", () => {
    expect(cacheSeconds(new Date("2026-11-30T23:59:59+01:00"), zone)).toBe(5);
  });
});
