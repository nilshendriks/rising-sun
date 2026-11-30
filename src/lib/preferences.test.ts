import { describe, expect, it } from "vitest";
import { devicePreferences } from "@/lib/preferences";

// The table from docs/specs/04-units.md, step 1.
describe("devicePreferences", () => {
  it.each([
    ["en-US", "Europe/Amsterdam", "C", "h23"],
    ["en", "Europe/Amsterdam", "C", "h23"],
    ["en-US", "America/New_York", "F", "h12"],
    ["en-US", "Pacific/Honolulu", "F", "h12"],
    ["en-GB", "Europe/London", "C", "h23"],
    ["nl-NL", "Europe/Amsterdam", "C", "h23"],
    ["ja-JP", "Asia/Tokyo", "C", "h23"],
    ["en-AU", "Australia/Sydney", "C", "h12"],
    ["en-IN", "Asia/Kolkata", "C", "h12"],
  ])("%s in %s → %s, %s", (language, timeZone, unit, hourCycle) => {
    expect(devicePreferences(language, timeZone)).toEqual({ unit, hourCycle });
  });
});
