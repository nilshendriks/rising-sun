// A local wall-clock time in a time zone, as ISO 8601 with the UTC
// offset valid at that moment (so daylight-saving switches are right):
// ("2027-03-28T07:15", "Europe/Amsterdam") -> "2027-03-28T07:15:00+02:00"
export function localTimeToIso(localTime: string, timeZone: string): string {
  const [date, time] = localTime.split("T");
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute, second = 0] = time.split(":").map(Number);
  const asIfUtc = Date.UTC(year, month - 1, day, hour, minute, second);

  // The offset depends on the moment we're looking for, so guess with
  // the offset at the wall-clock time read as UTC, then check once.
  let offset = offsetMinutes(asIfUtc, timeZone);
  offset = offsetMinutes(asIfUtc - offset * 60_000, timeZone);

  const seconds = String(second).padStart(2, "0");
  return `${date}T${pad(hour)}:${pad(minute)}:${seconds}${formatOffset(offset)}`;
}

// The zone's UTC offset in minutes at a moment, e.g. +540 for Tokyo.
function offsetMinutes(timestamp: number, timeZone: string): number {
  const name = new Intl.DateTimeFormat("en-US", {
    timeZone,
    timeZoneName: "longOffset",
  })
    .formatToParts(timestamp)
    .find((part) => part.type === "timeZoneName")?.value;

  // "GMT+09:00", "GMT-03:30", or "GMT" for UTC itself.
  const match = name?.match(/^GMT([+-])(\d{2}):(\d{2})$/);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}

// 540 -> "+09:00", -210 -> "-03:30"
function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+";
  const absolute = Math.abs(minutes);
  return `${sign}${pad(Math.floor(absolute / 60))}:${pad(absolute % 60)}`;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}
