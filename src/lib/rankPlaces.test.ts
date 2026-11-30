import { describe, expect, it } from "vitest";
import type { Place } from "@/lib/geocoding/types";
import { rankPlaces } from "@/lib/rankPlaces";

function place(id: string, timeZone: string, population?: number): Place {
  return {
    id,
    name: id,
    lat: 0,
    lon: 0,
    timeZone,
    ...(population !== undefined && { population }),
  };
}

const ids = (places: Place[]) => places.map((p) => p.id);

describe("rankPlaces", () => {
  it("puts places in the device's time zone first", () => {
    const results = [
      place("berlin-village", "Europe/Berlin", 900),
      place("sittard", "Europe/Amsterdam", 48400),
      place("other-village", "Europe/Berlin"),
    ];
    expect(ids(rankPlaces(results, "Europe/Amsterdam"))).toEqual([
      "sittard",
      "berlin-village",
      "other-village",
    ]);
  });

  it("orders by population within each group, unknown as 0", () => {
    const results = [
      place("a", "Asia/Tokyo"),
      place("b", "Europe/Berlin", 10),
      place("c", "Europe/Amsterdam", 5),
      place("d", "Europe/Amsterdam", 50),
      place("e", "Europe/Paris", 1000),
    ];
    expect(ids(rankPlaces(results, "Europe/Amsterdam"))).toEqual([
      "d",
      "c",
      "e",
      "b",
      "a",
    ]);
  });

  it("keeps the provider's order for ties", () => {
    const results = [
      place("first", "Europe/Berlin"),
      place("second", "Europe/Berlin"),
      place("third", "Europe/Berlin"),
    ];
    expect(ids(rankPlaces(results, "Europe/Amsterdam"))).toEqual([
      "first",
      "second",
      "third",
    ]);
  });

  it("keeps all results and doesn't change the input", () => {
    const results = [place("x", "Asia/Tokyo"), place("y", "Europe/Amsterdam")];
    const ranked = rankPlaces(results, "Europe/Amsterdam");
    expect(ranked).toHaveLength(2);
    expect(ids(results)).toEqual(["x", "y"]);
  });
});
