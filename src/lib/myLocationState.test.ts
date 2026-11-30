import { describe, expect, it } from "vitest";
import {
  parseStoredPosition,
  POSITION_MAX_AGE_MS,
  roundCoordinate,
  shouldRefreshPosition,
} from "@/lib/myLocationState";

describe("roundCoordinate", () => {
  it.each([
    [52.37403, 52.37],
    [4.88969, 4.89],
    [-157.85834, -157.86],
    [35.6895, 35.69],
    [-0.001, 0], // not -0
    [0, 0],
  ])("%d → %d", (value, expected) => {
    expect(Object.is(roundCoordinate(value), expected)).toBe(true);
  });
});

describe("shouldRefreshPosition", () => {
  const taken = Date.parse("2026-11-30T12:00:00Z");

  it("is false within 15 minutes", () => {
    expect(shouldRefreshPosition(taken, taken + POSITION_MAX_AGE_MS - 1)).toBe(
      false,
    );
  });

  it("is true after 15 minutes", () => {
    expect(shouldRefreshPosition(taken, taken + POSITION_MAX_AGE_MS)).toBe(
      true,
    );
  });
});

describe("parseStoredPosition", () => {
  it("reads a stored position", () => {
    const raw = JSON.stringify({ lat: 52.37, lon: 4.89, updatedAt: 1000 });
    expect(parseStoredPosition(raw)).toEqual({
      lat: 52.37,
      lon: 4.89,
      updatedAt: 1000,
    });
  });

  it("rounds coordinates that were stored more precisely", () => {
    const raw = JSON.stringify({ lat: 52.37403, lon: 4.88969, updatedAt: 1 });
    expect(parseStoredPosition(raw)).toEqual({
      lat: 52.37,
      lon: 4.89,
      updatedAt: 1,
    });
  });

  it.each([
    ["nothing stored", null],
    ["invalid JSON", "{oops"],
    ["not an object", "[1,2]"],
    ["missing fields", JSON.stringify({ lat: 1, lon: 2 })],
    [
      "text instead of numbers",
      JSON.stringify({ lat: "1", lon: 2, updatedAt: 1 }),
    ],
    ["out of range", JSON.stringify({ lat: 91, lon: 2, updatedAt: 1 })],
    ["NaN", '{"lat":1,"lon":2,"updatedAt":null}'],
  ])("gives null for %s", (_, raw) => {
    expect(parseStoredPosition(raw)).toBeNull();
  });
});
