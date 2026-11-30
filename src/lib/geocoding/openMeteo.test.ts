import { describe, expect, it } from "vitest";
import {
  toPlaces,
  type OpenMeteoGeocodingResponse,
} from "@/lib/geocoding/openMeteo";

// Trimmed from a real geocoding response for "sitt", with extra fields
// the provider sends (ignored) and a result without a time zone.
const sample = {
  generationtime_ms: 0.4,
  results: [
    {
      id: 2747203,
      name: "Sittard",
      latitude: 50.99833,
      longitude: 5.86944,
      elevation: 49,
      feature_code: "PPL",
      country_code: "NL",
      timezone: "Europe/Amsterdam",
      population: 37425,
      country: "The Netherlands",
      admin1: "Limburg",
      admin2: "Sittard-Geleen",
    },
    {
      id: 1,
      name: "Nowhere",
      latitude: 0,
      longitude: 0,
      country: "Sea",
    },
    {
      id: 2055931,
      name: "Sitte",
      latitude: 61.6,
      longitude: 125.5,
      timezone: "Asia/Yakutsk",
    },
  ],
} as OpenMeteoGeocodingResponse;

describe("toPlaces", () => {
  it("turns results into places and drops those without a time zone", () => {
    expect(toPlaces(sample)).toEqual([
      {
        id: "gn-2747203",
        name: "Sittard",
        region: "Limburg",
        country: "The Netherlands",
        lat: 50.99833,
        lon: 5.86944,
        timeZone: "Europe/Amsterdam",
        population: 37425,
      },
      // No region, country or population in the response: none here.
      {
        id: "gn-2055931",
        name: "Sitte",
        lat: 61.6,
        lon: 125.5,
        timeZone: "Asia/Yakutsk",
      },
    ]);
  });

  it("gives no places when the provider found nothing", () => {
    expect(toPlaces({})).toEqual([]);
  });
});
