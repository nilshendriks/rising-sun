import { describe, expect, it } from "vitest";
import type { Location } from "@/config/locations";
import {
  parseLocations,
  withLocation,
  withLocationMoved,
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

describe("withLocationMoved", () => {
  const a = { ...tokyo, id: "gn-1", name: "A" };
  const b = { ...tokyo, id: "gn-2", name: "B" };
  const c = { ...tokyo, id: "gn-3", name: "C" };
  const d = { ...tokyo, id: "gn-4", name: "D" };
  const list = [a, b, c, d];
  const names = (l: Location[]) => l.map((x) => x.name).join("");

  it("moves a place up", () => {
    expect(names(withLocationMoved(list, c.id, 1))).toBe("ACBD");
  });

  it("moves a place down", () => {
    expect(names(withLocationMoved(list, b.id, 2))).toBe("ACBD");
  });

  it("moves the last place to the top, and the first to the end", () => {
    expect(names(withLocationMoved(list, d.id, 0))).toBe("DABC");
    expect(names(withLocationMoved(list, a.id, 3))).toBe("BCDA");
  });

  it("gives the same list for an unknown id", () => {
    expect(withLocationMoved(list, "gn-9", 0)).toBe(list);
  });

  it.each([-1, 4, 1.5, Number.NaN])(
    "gives the same list for index %d",
    (index) => {
      expect(withLocationMoved(list, a.id, index)).toBe(list);
    },
  );

  it("gives the same list when it doesn't move", () => {
    expect(withLocationMoved(list, b.id, 1)).toBe(list);
  });

  it("never duplicates or loses a place", () => {
    for (const place of list) {
      for (let to = 0; to < list.length; to++) {
        const moved = withLocationMoved(list, place.id, to);
        expect(moved).toHaveLength(list.length);
        expect(new Set(moved.map((x) => x.id))).toEqual(
          new Set(list.map((x) => x.id)),
        );
        expect(moved[to]).toBe(place);
      }
    }
  });

  it("doesn't change the input", () => {
    withLocationMoved(list, d.id, 0);
    expect(names(list)).toBe("ABCD");
  });
});
