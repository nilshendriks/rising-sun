import { describe, expect, it } from "vitest";
import { formatTemperature } from "@/lib/format";

describe("formatTemperature", () => {
  it("rounds to whole degrees", () => {
    expect(formatTemperature(9.5)).toBe("10");
  });
});
