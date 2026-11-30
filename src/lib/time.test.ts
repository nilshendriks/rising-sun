import { describe, expect, it } from "vitest";
import { localTimeToIso } from "@/lib/time";

describe("localTimeToIso", () => {
  it.each([
    ["Europe/Amsterdam", "2027-03-27T07:00", "2027-03-27T07:00:00+01:00"],
    // Switch to summer time that night.
    ["Europe/Amsterdam", "2027-03-28T07:00", "2027-03-28T07:00:00+02:00"],
    // Switch back that night.
    ["Europe/Amsterdam", "2027-10-31T07:30", "2027-10-31T07:30:00+01:00"],
    ["America/New_York", "2027-11-07T06:30", "2027-11-07T06:30:00-05:00"],
    ["Asia/Tokyo", "2027-03-28T07:00", "2027-03-28T07:00:00+09:00"],
    ["Asia/Tokyo", "2027-07-01T04:30", "2027-07-01T04:30:00+09:00"],
  ])("%s %s → %s", (timeZone, local, expected) => {
    expect(localTimeToIso(local, timeZone)).toBe(expected);
  });
});
