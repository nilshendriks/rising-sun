import { describe, expect, it } from "vitest";
import { formatTemperature } from "@/lib/format";

describe("formatTemperature", () => {
  it.each([
    [9.5, "10"],
    [9.4, "9"],
    [-0.4, "0"], // not "-0"
    [-2.5, "-3"],
  ])("%d → %s", (value, expected) => {
    expect(formatTemperature(value)).toBe(expected);
  });
});
