"use client";

import { useEffect, useState } from "react";
import { Sunrise, Sunset } from "react-feather";
import type { Location } from "@/config/locations";
import type { Weather } from "@/lib/weather/types";
import DateTimeDisplay from "./DateTimeDisplay";
import TemperatureDisplay from "./TemperatureDisplay";
import styles from "./LocationCard.module.css";

// Matches the 1s SunBottomToCenter animation in globals.css.
const REVEAL_DELAY_MS = 1000;

interface Props {
  location: Location;
}

export default function LocationCard({ location }: Props) {
  const { name, lat, lon, unit } = location;
  const [weather, setWeather] = useState<Weather | null>(null);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [revealed, setRevealed] = useState(false);

  // Fetch the weather for this location.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`/api/weather?lat=${lat}&lon=${lon}`);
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
  }, [name, lat, lon]);

  // Tick the clock every second.
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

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
        {weather && (
          <DateTimeDisplay date={now} timeZone={weather.timezone} showDate />
        )}
        {error && <span>Weather unavailable</span>}
      </div>
      {revealed && weather && (
        <TemperatureDisplay
          feelsLike={unit === "C" ? weather.feelsLikeC : weather.feelsLikeF}
          actual={unit === "C" ? weather.tempC : weather.tempF}
        />
      )}
      <div className={styles.LocationCard__suninfo}>
        <div className={styles.LocationCard__sunrise}>
          <Sunrise />{" "}
          {weather ? (
            <DateTimeDisplay
              date={new Date(weather.sunrise)}
              timeZone={weather.timezone}
            />
          ) : (
            placeholder
          )}
        </div>
        <div className={styles.LocationCard__sunset}>
          <Sunset />{" "}
          {weather ? (
            <DateTimeDisplay
              date={new Date(weather.sunset)}
              timeZone={weather.timezone}
            />
          ) : (
            placeholder
          )}
        </div>
      </div>
    </div>
  );
}
