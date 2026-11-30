"use client";

import { formatTemperature } from "@/lib/format";
import styles from "./TemperatureDisplay.module.css";

interface Props {
  feelsLike: number; // in the card's unit
  actual: number; // in the card's unit
}

export default function TemperatureDisplay({ feelsLike }: Props) {
  return (
    <div className={styles.TemperatureDisplay}>
      <div className={styles.TemperatureDisplay__block}>
        <p className={styles.TemperatureDisplay__label}>feels like</p>
        <p className={styles.TemperatureDisplay__temperature}>
          {formatTemperature(feelsLike)}
          <span className={styles.degree}>°</span>
        </p>
      </div>
    </div>
  );
}
