"use client";

import Link from "next/link";
import { MinusCircle } from "react-feather";
import type { Location } from "@/config/locations";
import { formatTemperature, formatTime, temperatureLabel } from "@/lib/format";
import { useMinute } from "@/lib/useMinute";
import { usePreferences } from "@/lib/usePreferences";
import { useWeather } from "@/lib/useWeather";
import DateTimeDisplay from "./DateTimeDisplay";
import styles from "./LocationRow.module.css";

interface Props {
  location: Location;
  // Edit mode: not a link; a remove button on the left when onRemove is
  // given (not for the last location).
  editing?: boolean;
  onRemove?: () => void;
}

// One row of the locations list: name and local time, feels-like
// temperature on the right. Links to the location's card.
export default function LocationRow({
  location,
  editing = false,
  onRemove,
}: Props) {
  const { id, name, timeZone } = location;
  const preferences = usePreferences();
  const { weather } = useWeather(location);
  const now = useMinute();

  const feelsLike =
    weather && preferences
      ? preferences.unit === "C"
        ? weather.feelsLikeC
        : weather.feelsLikeF
      : null;

  const label = [
    name,
    now && preferences && formatTime(now, timeZone, preferences.hourCycle),
    feelsLike !== null && preferences
      ? `feels like ${temperatureLabel(feelsLike, preferences.unit)}`
      : "temperature not available",
  ]
    .filter(Boolean)
    .join(", ");

  const content = (
    <>
      <span className={styles.LocationRow__text}>
        <span className={styles.LocationRow__name}>{name}</span>
        {now && preferences && (
          <DateTimeDisplay
            date={now}
            timeZone={timeZone}
            hourCycle={preferences.hourCycle}
          />
        )}
      </span>
      <span className={styles.LocationRow__temperature}>
        {feelsLike === null ? (
          "–"
        ) : (
          <>
            {formatTemperature(feelsLike)}
            <span className={styles.degree}>°</span>
          </>
        )}
      </span>
    </>
  );

  if (editing) {
    return (
      <div className={styles.LocationRow}>
        {onRemove && (
          <button
            type="button"
            className={styles.LocationRow__remove}
            aria-label={`Remove ${name}`}
            data-remove
            onClick={onRemove}
          >
            <MinusCircle aria-hidden="true" />
          </button>
        )}
        {content}
      </div>
    );
  }

  return (
    <Link href={`/#${id}`} className={styles.LocationRow} aria-label={label}>
      {content}
    </Link>
  );
}
