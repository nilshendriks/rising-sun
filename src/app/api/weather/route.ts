import { NextResponse, type NextRequest } from "next/server";
import { getWeather } from "@/lib/weather/openMeteo";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lat = parseCoordinate(searchParams.get("lat"), 90);
  const lon = parseCoordinate(searchParams.get("lon"), 180);
  const timeZone = parseTimeZone(searchParams.get("tz"));

  if (lat === null || lon === null) {
    return NextResponse.json(
      { error: "lat must be between -90 and 90, lon between -180 and 180" },
      { status: 400 },
    );
  }
  if (timeZone === null) {
    return NextResponse.json(
      { error: "tz must be an IANA time zone, e.g. Asia/Tokyo" },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await getWeather(lat, lon, timeZone));
  } catch (error) {
    console.error("Weather provider error:", error);
    return NextResponse.json(
      { error: "Could not fetch weather data" },
      { status: 502 },
    );
  }
}

function parseCoordinate(value: string | null, limit: number): number | null {
  if (value === null || value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit ? number : null;
}

// Returns the zone's canonical name ("asia/tokyo" -> "Asia/Tokyo"), or
// null if it isn't a valid IANA time zone.
function parseTimeZone(value: string | null): string | null {
  if (value === null || value.trim() === "") return null;
  // Intl also accepts plain offsets like "+01:00"; those aren't zones.
  if (/^[+-]/.test(value)) return null;
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: value,
    }).resolvedOptions().timeZone;
  } catch {
    return null; // RangeError: invalid time zone
  }
}
