import { describe, expect, it } from "vitest";
import {
  isSameLocalDate,
  localDate,
  localTimeToIso,
  secondsUntilLocalMidnight,
} from "@/lib/time";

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

describe("localDate / isSameLocalDate", () => {
  it("uses the zone's date, not UTC's", () => {
    const instant = new Date("2026-11-30T15:30:00Z");
    expect(localDate(instant, "Asia/Tokyo")).toBe("2026-12-01");
    expect(localDate(instant, "Europe/Amsterdam")).toBe("2026-11-30");
    expect(localDate(instant, "Pacific/Honolulu")).toBe("2026-11-30");
  });

  it("compares dates in the zone", () => {
    const before = new Date("2026-11-30T14:30:00Z"); // 23:30 in Tokyo
    const after = new Date("2026-11-30T15:30:00Z"); // 00:30 next day
    expect(isSameLocalDate(before, after, "Asia/Tokyo")).toBe(false);
    expect(isSameLocalDate(before, after, "Europe/Amsterdam")).toBe(true);
  });

  it("handles a daylight-saving switch day", () => {
    // Amsterdam, 2027-03-28: 00:30 is +01:00, 23:30 is +02:00.
    const early = new Date("2027-03-28T00:30:00+01:00");
    const late = new Date("2027-03-28T23:30:00+02:00");
    const nextDay = new Date("2027-03-29T00:10:00+02:00");
    expect(isSameLocalDate(early, late, "Europe/Amsterdam")).toBe(true);
    expect(isSameLocalDate(late, nextDay, "Europe/Amsterdam")).toBe(false);
  });
});

describe("secondsUntilLocalMidnight", () => {
  it("counts to the zone's next midnight", () => {
    const now = new Date("2026-11-30T23:50:00+09:00"); // Tokyo
    expect(secondsUntilLocalMidnight(now, "Asia/Tokyo")).toBe(600);
    // The same moment is 15:50 in Amsterdam: 8 h 10 min to go.
    expect(secondsUntilLocalMidnight(now, "Europe/Amsterdam")).toBe(29_400);
  });

  it("is a full day at midnight itself", () => {
    const midnight = new Date("2026-11-30T00:00:00+01:00");
    expect(secondsUntilLocalMidnight(midnight, "Europe/Amsterdam")).toBe(
      86_400,
    );
  });

  it("knows the switch days are 23 and 25 hours long", () => {
    const spring = new Date("2027-03-28T00:00:00+01:00");
    expect(secondsUntilLocalMidnight(spring, "Europe/Amsterdam")).toBe(
      23 * 3600,
    );
    const autumn = new Date("2027-10-31T00:00:00+02:00");
    expect(secondsUntilLocalMidnight(autumn, "Europe/Amsterdam")).toBe(
      25 * 3600,
    );
    // After the spring switch: from 12:00 (+02:00) to midnight is 12 h.
    const noon = new Date("2027-03-28T12:00:00+02:00");
    expect(secondsUntilLocalMidnight(noon, "Europe/Amsterdam")).toBe(12 * 3600);
  });

  it("crosses month and year ends", () => {
    const now = new Date("2026-12-31T23:00:00Z"); // Amsterdam 00:00 Jan 1
    expect(secondsUntilLocalMidnight(now, "Europe/Amsterdam")).toBe(86_400);
    const nye = new Date("2026-12-31T22:59:00Z"); // 23:59 Dec 31
    expect(secondsUntilLocalMidnight(nye, "Europe/Amsterdam")).toBe(60);
  });
});
