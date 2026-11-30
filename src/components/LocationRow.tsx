"use client";

import Link from "next/link";
import { Menu, MinusCircle } from "react-feather";
import type { Location } from "@/config/locations";
import { formatTemperature, formatTime, temperatureLabel } from "@/lib/format";
import { requestMyLocation } from "@/lib/myLocationStore";
import { useMinute } from "@/lib/useMinute";
import { useMyLocation } from "@/lib/useMyLocation";
import { usePreferences } from "@/lib/usePreferences";
import { useWeather } from "@/lib/useWeather";
import DateTimeDisplay from "./DateTimeDisplay";
import styles from "./LocationRow.module.css";

interface Props {
  location: Location;
  // Edit mode: not a link; a remove button on the left when onRemove is
  // given (never for My Location).
  editing?: boolean;
  onRemove?: () => void;
  // Edit mode: a drag handle on the right (sortable places).
  dragHandleRef?: (element: Element | null) => void;
}

// One row of the locations list: name and local time, feels-like
// temperature on the right. Links to the location's card. My Location
// without a position shows its state on the right instead: a "Use my
// location" button (then the row isn't a link), "Locating…" or "Not
// available".
export default function LocationRow({
  location,
  editing = false,
  onRemove,
  dragHandleRef,
}: Props) {
  const { id, name, timeZone } = location;
  const preferences = usePreferences();
  const { weather } = useWeather(location);
  const now = useMinute();
  const myLocation = useMyLocation();
  const waitingForPosition =
    location.kind === "current" && myLocation.status !== "ready"
      ? myLocation.status
      : null;
  const showTime = now && preferences && waitingForPosition !== "checking";

  const feelsLike =
    weather && preferences
      ? preferences.unit === "C"
        ? weather.feelsLikeC
        : weather.feelsLikeF
      : null;

  const label = [
    name,
    showTime && formatTime(now, timeZone, preferences.hourCycle),
    waitingForPosition === "locating"
      ? "locating"
      : waitingForPosition === "denied" || waitingForPosition === "unavailable"
        ? "not available"
        : waitingForPosition
          ? null
          : feelsLike !== null && preferences
            ? `feels like ${temperatureLabel(feelsLike, preferences.unit)}`
            : "temperature not available",
  ]
    .filter(Boolean)
    .join(", ");

  const content = (
    <>
      <span className={styles.LocationRow__text}>
        <span className={styles.LocationRow__name}>{name}</span>
        {showTime && (
          <DateTimeDisplay
            date={now}
            timeZone={timeZone}
            hourCycle={preferences.hourCycle}
          />
        )}
      </span>
      {waitingForPosition === null && (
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
      )}
      {waitingForPosition === "idle" && !editing && (
        <button
          type="button"
          className={styles.LocationRow__action}
          onClick={requestMyLocation}
        >
          Use my location
        </button>
      )}
      {waitingForPosition === "locating" && (
        <span className={styles.LocationRow__status}>Locating…</span>
      )}
      {(waitingForPosition === "denied" ||
        waitingForPosition === "unavailable") && (
        <span className={styles.LocationRow__status}>Not available</span>
      )}
    </>
  );

  // In edit mode, and with the "Use my location" button: not a link.
  if (editing || waitingForPosition === "idle") {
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
        {editing && dragHandleRef && (
          <button
            ref={dragHandleRef}
            type="button"
            className={styles.LocationRow__handle}
            aria-label={`Reorder ${name}`}
          >
            <Menu aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  return (
    <Link href={`/#${id}`} className={styles.LocationRow} aria-label={label}>
      {content}
    </Link>
  );
}
