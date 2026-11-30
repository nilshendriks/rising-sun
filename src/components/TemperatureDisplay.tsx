"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { formatTemperature, temperatureLabel } from "@/lib/format";
import type { Unit } from "@/lib/preferences";
import styles from "./TemperatureDisplay.module.css";

// Each half of the flip (0° → 90°, then 90° → 0°); about 400 ms in total.
const HALF_FLIP_MS = 200;

interface Props {
  feelsLike: number; // in the preferred unit
  actual: number; // in the preferred unit
  unit: Unit;
}

export default function TemperatureDisplay({ feelsLike, actual, unit }: Props) {
  const [showActual, setShowActual] = useState(false);
  const faceRef = useRef<HTMLSpanElement>(null);
  const flipping = useRef(false);

  const shown = showActual ? actual : feelsLike;
  const value = formatTemperature(shown);
  const label = showActual ? "actual" : "feels like";
  const spoken = temperatureLabel(shown, unit); // "7 degrees Celsius"
  const ariaLabel = showActual
    ? `Actual ${spoken}. Show feels-like temperature.`
    : `Feels like ${spoken}. Show actual temperature.`;

  async function flip() {
    const face = faceRef.current;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!face || reduceMotion) {
      setShowActual((current) => !current);
      return;
    }

    // Ignore taps while a flip is running, so it can't end up stuck
    // mid-rotation or showing the wrong label.
    if (flipping.current) return;
    flipping.current = true;

    try {
      await face.animate(
        [
          { transform: "perspective(600px) rotateY(0deg)" },
          { transform: "perspective(600px) rotateY(90deg)" },
        ],
        { duration: HALF_FLIP_MS, easing: "ease-in" },
      ).finished;

      // Swap the content while it's edge-on, before the next frame.
      flushSync(() => setShowActual((current) => !current));

      await face.animate(
        [
          { transform: "perspective(600px) rotateY(90deg)" },
          { transform: "perspective(600px) rotateY(0deg)" },
        ],
        { duration: HALF_FLIP_MS, easing: "ease-out" },
      ).finished;
    } finally {
      flipping.current = false;
    }
  }

  return (
    <div className={styles.TemperatureDisplay}>
      <button
        type="button"
        className={styles.TemperatureDisplay__block}
        aria-label={ariaLabel}
        onClick={flip}
      >
        <span ref={faceRef} className={styles.TemperatureDisplay__face}>
          <span className={styles.TemperatureDisplay__label}>{label}</span>
          <span className={styles.TemperatureDisplay__temperature}>
            {value}
            <span className={styles.degree}>°</span>
          </span>
        </span>
      </button>
    </div>
  );
}
