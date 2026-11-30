"use client";

import { useEffect, useState } from "react";
import { Sunrise, Sunset } from "react-feather";
import type { Location } from "@/config/locations";
import { usePlayIntro } from "@/lib/useIntro";
import { useMinute } from "@/lib/useMinute";
import { usePreferences } from "@/lib/usePreferences";
import { useWeather } from "@/lib/useWeather";
import DateTimeDisplay from "./DateTimeDisplay";
import TemperatureDisplay from "./TemperatureDisplay";
import styles from "./LocationCard.module.css";

// Matches the 1s SunBottomToCenter animation in globals.css.
const REVEAL_DELAY_MS = 1000;

interface Props {
  location: Location;
}

export default function LocationCard({ location }: Props) {
  const { id, name, timeZone } = location;
  const preferences = usePreferences();
  const { weather, error } = useWeather(location);
  const now = useMinute();
  const playIntro = usePlayIntro();
  const [revealed, setRevealed] = useState(!playIntro);

  // During the intro, show the temperature once the sun has risen.
  useEffect(() => {
    if (!playIntro) return;
    const timer = setTimeout(() => setRevealed(true), REVEAL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [playIntro]);

  const placeholder = error ? "–" : "Loading...";

  return (
    <div id={id} className={styles.LocationCard}>
      <p className={styles.LocationCard__location}>{name}</p>
      <div className={styles.LocationCard__time}>
        {now && preferences && (
          <DateTimeDisplay
            date={now}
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
          unit={preferences.unit}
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
