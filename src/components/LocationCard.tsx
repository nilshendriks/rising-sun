"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Sunrise, Sunset } from "react-feather";
import type { Location } from "@/config/locations";
import { usePreferences } from "@/lib/usePreferences";
import type { Weather } from "@/lib/weather/types";
import DateTimeDisplay from "./DateTimeDisplay";
import TemperatureDisplay from "./TemperatureDisplay";
import styles from "./LocationCard.module.css";

// Matches the 1s SunBottomToCenter animation in globals.css.
const REVEAL_DELAY_MS = 1000;
const MINUTE_MS = 60_000;

// The clock: the current minute, updated at each minute boundary and
// when the page becomes visible again (background tabs throttle timers).
function subscribeToMinute(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function scheduleNextMinute() {
    timer = setTimeout(
      () => {
        onChange();
        scheduleNextMinute();
      },
      MINUTE_MS - (Date.now() % MINUTE_MS),
    );
  }
  function onVisibilityChange() {
    if (document.visibilityState === "visible") onChange();
  }

  scheduleNextMinute();
  document.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

function getCurrentMinute(): number {
  return Math.floor(Date.now() / MINUTE_MS);
}

// No clock in the server HTML: the page is prerendered at build time.
function getServerMinute(): null {
  return null;
}

interface Props {
  location: Location;
}

export default function LocationCard({ location }: Props) {
  const { name, lat, lon, timeZone } = location;
  const preferences = usePreferences();
  const [weather, setWeather] = useState<Weather | null>(null);
  const [error, setError] = useState(false);
  const minute = useSyncExternalStore(
    subscribeToMinute,
    getCurrentMinute,
    getServerMinute,
  );
  const [revealed, setRevealed] = useState(false);

  // Fetch the weather for this location.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const params = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
          tz: timeZone,
        });
        const response = await fetch(`/api/weather?${params}`);
        if (!response.ok) {
          throw new Error(`Weather request failed: ${response.status}`);
        }
        const data: Weather = await response.json();
        if (!cancelled) setWeather(data);
      } catch (err) {
        console.error(`Error fetching weather for ${name}:`, err);
        if (!cancelled) setError(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [name, lat, lon, timeZone]);

  // Show the temperature once the sun animation has finished.
  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), REVEAL_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const placeholder = error ? "–" : "Loading...";

  return (
    <div className={styles.LocationCard}>
      <p className={styles.LocationCard__location}>{name}</p>
      <div className={styles.LocationCard__time}>
        {minute !== null && preferences && (
          <DateTimeDisplay
            date={new Date(minute * MINUTE_MS)}
            timeZone={timeZone}
            hourCycle={preferences.hourCycle}
            showDate
          />
        )}
        {error && <span>Weather unavailable</span>}
      </div>
      {revealed && weather && preferences && (
        <TemperatureDisplay
          feelsLike={
            preferences.unit === "C" ? weather.feelsLikeC : weather.feelsLikeF
          }
          actual={preferences.unit === "C" ? weather.tempC : weather.tempF}
        />
      )}
      <div className={styles.LocationCard__suninfo}>
        <div>
          <Sunrise />{" "}
          {weather && preferences ? (
            <DateTimeDisplay
              date={new Date(weather.sunrise)}
              timeZone={timeZone}
              hourCycle={preferences.hourCycle}
            />
          ) : (
            placeholder
          )}
        </div>
        <div>
          <Sunset />{" "}
          {weather && preferences ? (
            <DateTimeDisplay
              date={new Date(weather.sunset)}
              timeZone={timeZone}
              hourCycle={preferences.hourCycle}
            />
          ) : (
            placeholder
          )}
        </div>
      </div>
    </div>
  );
}
