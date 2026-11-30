import { NextResponse, type NextRequest } from "next/server";
import { searchPlaces } from "@/lib/geocoding/openMeteo";

const MIN_QUERY_LENGTH = 2;
const MAX_QUERY_LENGTH = 100;

// GET /api/geocode?q=… → { results: Place[] }
export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim();

  if (query.length < MIN_QUERY_LENGTH) {
    return NextResponse.json({ results: [] });
  }
  if (query.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      { error: `q must be at most ${MAX_QUERY_LENGTH} characters` },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json({ results: await searchPlaces(query) });
  } catch (error) {
    console.error("Geocoding provider error:", error);
    return NextResponse.json(
      { error: "Could not search places" },
      { status: 502 },
    );
  }
}
