"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Location, PlaceLocation } from "@/config/locations";
import { secondsUntilLocalMidnight } from "@/lib/time";
import type { Weather } from "@/lib/weather/types";
import { isWeatherStale, WEATHER_MAX_AGE_MS } from "@/lib/weatherFreshness";

interface WeatherState {
  weather: Weather | null;
  error: boolean; // only when there's no weather to show
}

// One per location, shared by every card and row showing it, for this
// visit (a reload clears it). Keeps the last result, so components that
// mount again show it without a loading state, and refreshes it while
// something shows it and the page is visible.
interface Entry {
  location: Located;
  state: WeatherState; // the snapshot: replaced, never changed in place
  fetchedAt: number;
  loading: boolean;
  timer: ReturnType<typeof setTimeout> | null; // the next refresh check
  listeners: Set<() => void>;
}

// A location with coordinates: every place, and My Location once known.
type Located = Pick<PlaceLocation, "name" | "lat" | "lon" | "timeZone">;

const EMPTY: WeatherState = { weather: null, error: false };
const entries = new Map<string, Entry>();
let listeningForVisibility = false;

// The cache key and the API query. My Location's coordinates are
// rounded (~1 km), so a real move fetches new weather and tiny jitter
// doesn't.
function queryFor({ lat, lon, timeZone }: Located): string {
  return new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    tz: timeZone,
  }).toString();
}

function entryFor(location: Located): Entry {
  const key = queryFor(location);
  let entry = entries.get(key);
  if (!entry) {
    entry = {
      location,
      state: EMPTY,
      fetchedAt: 0,
      loading: false,
      timer: null,
      listeners: new Set(),
    };
    entries.set(key, entry);
  }
  return entry;
}

function setState(entry: Entry, state: WeatherState) {
  entry.state = state;
  entry.listeners.forEach((listener) => listener());
}

// Fetches unless the current result is still fresh or a fetch is already
// running. The current data stays on screen meanwhile.
async function refreshIfStale(entry: Entry) {
  const { weather } = entry.state;
  const { name, timeZone } = entry.location;
  const fresh =
    weather &&
    !isWeatherStale(
      { weather, fetchedAt: entry.fetchedAt },
      new Date(),
      timeZone,
    );
  if (entry.loading || fresh) return;

  entry.loading = true;
  try {
    const response = await fetch(`/api/weather?${queryFor(entry.location)}`);
    if (!response.ok) {
      throw new Error(`Weather request failed: ${response.status}`);
    }
    const data: Weather = await response.json();
    entry.fetchedAt = Date.now();
    setState(entry, { weather: data, error: false });
  } catch (err) {
    console.error(`Error fetching weather for ${name}:`, err);
    // A result on screen stays; only report an error without one.
    if (!entry.state.weather) setState(entry, { weather: null, error: true });
  } finally {
    entry.loading = false;
    scheduleRefresh(entry);
  }
}

// One timer per location: checks again when the result turns stale (10
// minutes, or just after the location's next midnight if that's
// sooner). While the page is hidden it skips; becoming visible again
// checks right away (onVisibilityChange).
function scheduleRefresh(entry: Entry) {
  if (entry.timer) clearTimeout(entry.timer);
  entry.timer = null;
  if (entry.listeners.size === 0) return; // nothing shows it any more

  const untilMidnightMs =
    secondsUntilLocalMidnight(new Date(), entry.location.timeZone) * 1000;
  entry.timer = setTimeout(
    () => {
      entry.timer = null;
      if (document.visibilityState === "visible") refreshIfStale(entry);
    },
    Math.min(WEATHER_MAX_AGE_MS, untilMidnightMs + 1000),
  );
}

function onVisibilityChange() {
  if (document.visibilityState !== "visible") return;
  for (const entry of entries.values()) {
    if (entry.listeners.size > 0) refreshIfStale(entry);
  }
}

function subscribe(entry: Entry, onChange: () => void) {
  if (!listeningForVisibility) {
    document.addEventListener("visibilitychange", onVisibilityChange);
    listeningForVisibility = true;
  }
  entry.listeners.add(onChange);
  if (entry.listeners.size === 1) refreshIfStale(entry);

  return () => {
    entry.listeners.delete(onChange);
    if (entry.listeners.size === 0 && entry.timer) {
      clearTimeout(entry.timer);
      entry.timer = null;
    }
  };
}

function getServerState(): WeatherState {
  return EMPTY;
}

function noSubscription() {
  return () => {};
}

// The weather for a location, via our API route. Empty on the server and
// during hydration, so the first render matches. Empty, without a fetch,
// for My Location while its position isn't known.
export function useWeather(location: Location): WeatherState {
  const { name, lat, lon, timeZone } = location;
  const entry =
    lat === undefined || lon === undefined
      ? null
      : entryFor({ name, lat, lon, timeZone });
  const subscribeToEntry = useCallback(
    (onChange: () => void) =>
      entry ? subscribe(entry, onChange) : noSubscription(),
    [entry],
  );
  return useSyncExternalStore(
    subscribeToEntry,
    () => entry?.state ?? EMPTY,
    getServerState,
  );
}
