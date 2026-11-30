"use client";

import { useEffect, useState } from "react";
import type { Place } from "@/lib/geocoding/types";
import { rankPlaces } from "@/lib/rankPlaces";

const DEBOUNCE_MS = 250;
const MIN_QUERY_LENGTH = 2;

export type PlaceSearch =
  | { status: "idle" } // query too short: show the list
  | { status: "loading"; results: Place[] } // previous results meanwhile
  | { status: "done"; results: Place[] }
  | { status: "error" };

// Searches places via /api/geocode, debounced; stale requests are
// aborted, so results always belong to the current query. Results are
// ranked for this device (rankPlaces).
export function usePlaceSearch(query: string): PlaceSearch {
  const trimmed = query.trim();
  const [response, setResponse] = useState<{
    query: string;
    results: Place[] | null; // null: request failed
  } | null>(null);

  useEffect(() => {
    if (trimmed.length < MIN_QUERY_LENGTH) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/geocode?${new URLSearchParams({ q: trimmed })}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        const data: { results: Place[] } = await res.json();
        const deviceTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        setResponse({
          query: trimmed,
          results: rankPlaces(data.results, deviceTimeZone),
        });
      } catch (err) {
        if (controller.signal.aborted) return; // a newer query took over
        console.error("Place search failed:", err);
        setResponse({ query: trimmed, results: null });
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  if (trimmed.length < MIN_QUERY_LENGTH) return { status: "idle" };
  if (response?.query === trimmed) {
    return response.results
      ? { status: "done", results: response.results }
      : { status: "error" };
  }
  return { status: "loading", results: response?.results ?? [] };
}
