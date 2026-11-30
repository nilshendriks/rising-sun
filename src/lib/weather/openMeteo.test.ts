import { describe, expect, it } from "vitest";
import { toWeather, type OpenMeteoResponse } from "@/lib/weather/openMeteo";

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
