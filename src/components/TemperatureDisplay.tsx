"use client";

import { useState } from "react";
import { formatTemperature } from "@/lib/format";
import styles from "./TemperatureDisplay.module.css";

interface Props {
  feelsLike: number; // in the card's unit
  actual: number; // in the card's unit
}

export default function TemperatureDisplay({ feelsLike, actual }: Props) {
  const [showActual, setShowActual] = useState(false);

  const value = formatTemperature(showActual ? actual : feelsLike);
  const label = showActual ? "actual" : "feels like";
  const degrees = value === "1" || value === "-1" ? "degree" : "degrees";
  const ariaLabel = showActual
    ? `Actual ${value} ${degrees}. Show feels-like temperature.`
    : `Feels like ${value} ${degrees}. Show actual temperature.`;

  return (
    <div className={styles.TemperatureDisplay}>
      <button
        type="button"
        className={styles.TemperatureDisplay__block}
        aria-label={ariaLabel}
        onClick={() => setShowActual((current) => !current)}
      >
        <span className={styles.TemperatureDisplay__label}>{label}</span>
        <span className={styles.TemperatureDisplay__temperature}>
          {value}
          <span className={styles.degree}>°</span>
        </span>
      </button>
    </div>
  );
}
