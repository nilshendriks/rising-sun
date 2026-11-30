"use client";

import { useEffect, useState } from "react";
import { Sunrise, Sunset } from "react-feather";
import type { Location } from "@/config/locations";
import { useMinute } from "@/lib/useMinute";
import { useMyLocation } from "@/lib/useMyLocation";
import { usePreferences } from "@/lib/usePreferences";
import { useWeather } from "@/lib/useWeather";
import { hasCurrentSunTimes } from "@/lib/weatherFreshness";
import DateTimeDisplay from "./DateTimeDisplay";
import MyLocationPrompt from "./MyLocationPrompt";
import TemperatureDisplay from "./TemperatureDisplay";
import styles from "./LocationCard.module.css";

// Matches the 1s SunBottomToCenter animation in Sun.module.css.
const REVEAL_DELAY_MS = 1000;

interface Props {
  location: Location;
  playIntro: boolean; // false: everything shown at once, no reveal
}

export default function LocationCard({ location, playIntro }: Props) {
  const { id, name, timeZone } = location;
  const preferences = usePreferences();
  const { weather, error } = useWeather(location);
  const now = useMinute();
  const myLocation = useMyLocation();
  // My Location without a position: no weather; the prompt instead.
  const waitingForPosition =
    location.kind === "current" && myLocation.status !== "ready"
      ? myLocation.status
      : null;
  const [revealed, setRevealed] = useState(!playIntro);

  // During the intro, show the temperature once the sun has risen.
  useEffect(() => {
    if (!playIntro) return;
    const timer = setTimeout(() => setRevealed(true), REVEAL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [playIntro]);

  const placeholder = error ? "–" : "Loading...";
  // Just after local midnight the data can still be yesterday's: then no
  // sun times ("–") until fresh data arrives.
  const sunTimes =
    weather && preferences && now
      ? hasCurrentSunTimes(weather, now, timeZone)
        ? weather
        : null
      : undefined;
  const sunPlaceholder = sunTimes === null ? "–" : placeholder;

  return (
    <div id={id} className={styles.LocationCard}>
      <p className={styles.LocationCard__location}>{name}</p>
      <div className={styles.LocationCard__time}>
        {now && preferences && waitingForPosition !== "checking" && (
          <DateTimeDisplay
            date={now}
            timeZone={timeZone}
            hourCycle={preferences.hourCycle}
            showDate
          />
        )}
        {error && <span>Weather unavailable</span>}
      </div>
      {revealed && waitingForPosition && (
        <MyLocationPrompt status={waitingForPosition} />
      )}
      {revealed && weather && preferences && !waitingForPosition && (
        <TemperatureDisplay
          feelsLike={
            preferences.unit === "C" ? weather.feelsLikeC : weather.feelsLikeF
          }
          actual={preferences.unit === "C" ? weather.tempC : weather.tempF}
          unit={preferences.unit}
        />
      )}
      <div
        className={styles.LocationCard__suninfo}
        hidden={waitingForPosition !== null}
      >
        <div>
          <Sunrise />{" "}
          {sunTimes && preferences ? (
            <DateTimeDisplay
              date={new Date(sunTimes.sunrise)}
              timeZone={timeZone}
              hourCycle={preferences.hourCycle}
            />
          ) : (
            sunPlaceholder
          )}
        </div>
        <div>
          <Sunset />{" "}
          {sunTimes && preferences ? (
            <DateTimeDisplay
              date={new Date(sunTimes.sunset)}
              timeZone={timeZone}
              hourCycle={preferences.hourCycle}
            />
          ) : (
            sunPlaceholder
          )}
        </div>
      </div>
    </div>
  );
}
