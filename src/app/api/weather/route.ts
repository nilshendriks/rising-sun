import { NextResponse, type NextRequest } from "next/server";
import { getWeather } from "@/lib/weather/openMeteo";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lat = parseCoordinate(searchParams.get("lat"), 90);
  const lon = parseCoordinate(searchParams.get("lon"), 180);

  if (lat === null || lon === null) {
    return NextResponse.json(
      { error: "lat must be between -90 and 90, lon between -180 and 180" },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(await getWeather(lat, lon));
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
