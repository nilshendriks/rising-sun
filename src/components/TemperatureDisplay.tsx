"use client";

import { formatTemperature } from "@/lib/format";
import styles from "./TemperatureDisplay.module.css";

interface Props {
  temp_c: number;
  temp_f?: number;
  unit: string;
}

export default function TemperatureDisplay({ temp_c, temp_f, unit }: Props) {
  const temperature = unit === "C" ? temp_c : (temp_f ?? temp_c);

  return (
    <div className={styles.TemperatureDisplay}>
      <p className={styles.TemperatureDisplay__temperature}>
        {formatTemperature(temperature)}
        <span className={styles.degree}>°</span>
      </p>
    </div>
  );
}
