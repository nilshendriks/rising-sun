import { describe, expect, it } from "vitest";
import type { Location } from "@/config/locations";
import {
  parseLocations,
  withLocation,
  withoutLocation,
} from "@/lib/locationsList";

const tokyo: Location = {
  id: "gn-1850147",
  kind: "place",
  name: "Tokyo",
  lat: 35.6895,
  lon: 139.69171,
  timeZone: "Asia/Tokyo",
};
const amsterdam: Location = {
  id: "gn-2759794",
  kind: "place",
  name: "Amsterdam",
  region: "North Holland",
  country: "The Netherlands",
  lat: 52.37403,
  lon: 4.88969,
  timeZone: "Europe/Amsterdam",
};
const here: Location = { ...amsterdam, id: "current", kind: "current" };
const defaults = [tokyo];

describe("parseLocations", () => {
  it("gives the default list when nothing is stored", () => {
    expect(parseLocations(null, defaults)).toBe(defaults);
  });

  it("keeps an empty list: all places removed", () => {
    expect(parseLocations("[]", defaults)).toEqual([]);
  });

  it("drops My Location entries (it isn't stored in the list)", () => {
    expect(parseLocations(JSON.stringify([here, amsterdam]), defaults)).toEqual(
      [amsterdam],
    );
  });

  it("reads a stored list", () => {
    expect(parseLocations(JSON.stringify([amsterdam]), defaults)).toEqual([
      amsterdam,
    ]);
  });

  it("treats a missing kind as a place", () => {
    const { kind, ...withoutKind } = amsterdam;
    void kind;
    expect(parseLocations(JSON.stringify([withoutKind]), defaults)).toEqual([
      amsterdam,
    ]);
  });

  it.each([
    ["invalid JSON", "{oops"],
    ["not a list", JSON.stringify({ id: "gn-1" })],
    [
      "only invalid entries",
      JSON.stringify([
        null,
        { id: "x" },
        { ...amsterdam, id: "Not A Slug" },
        { ...amsterdam, kind: "home" },
        { ...amsterdam, name: " " },
        { ...amsterdam, lat: "52" },
        { ...amsterdam, lat: 91 },
        { ...amsterdam, lon: -181 },
        { ...amsterdam, timeZone: "Mars/Base" },
      ]),
    ],
  ])("falls back to the default list on %s", (_, raw) => {
    expect(parseLocations(raw, defaults)).toBe(defaults);
  });

  it("drops invalid entries and duplicate ids, keeping the rest", () => {
    const raw = JSON.stringify([amsterdam, { id: "bad" }, amsterdam, tokyo]);
    expect(parseLocations(raw, defaults)).toEqual([amsterdam, tokyo]);
  });

  it("drops empty region and country", () => {
    const raw = JSON.stringify([{ ...tokyo, region: "", country: "" }]);
    expect(parseLocations(raw, defaults)).toEqual([tokyo]);
  });
});

describe("withLocation", () => {
  it("appends a new location", () => {
    expect(withLocation([tokyo], amsterdam)).toEqual([tokyo, amsterdam]);
  });

  it("doesn't add a location whose id is already there", () => {
    const list = [tokyo, amsterdam];
    expect(withLocation(list, { ...amsterdam, name: "Other" })).toBe(list);
  });
});

describe("withoutLocation", () => {
  it("removes a location", () => {
    expect(withoutLocation([tokyo, amsterdam], tokyo.id)).toEqual([amsterdam]);
  });

  it("can remove the last place", () => {
    expect(withoutLocation([tokyo], tokyo.id)).toEqual([]);
  });

  it('can\'t remove a "current" location', () => {
    expect(withoutLocation([here, tokyo], here.id)).toBeNull();
  });

  it("does nothing for an unknown id", () => {
    expect(withoutLocation([tokyo, amsterdam], "gn-1")).toBeNull();
  });
});
