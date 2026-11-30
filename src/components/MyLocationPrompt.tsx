"use client";

import Link from "next/link";
import type { MyLocationStatus } from "@/lib/myLocationState";
import { requestMyLocation } from "@/lib/myLocationStore";
import styles from "./MyLocationPrompt.module.css";

interface Props {
  status: Exclude<MyLocationStatus, "ready">;
}

// My Location's card while there's no position: on the sun, where the
// temperature normally is. Quiet: the card's own type and colours.
export default function MyLocationPrompt({ status }: Props) {
  if (status === "checking") return null; // no flash of the invitation

  return (
    <div className={styles.MyLocationPrompt} aria-live="polite">
      {status === "idle" && (
        <button
          type="button"
          className={styles.MyLocationPrompt__button}
          onClick={requestMyLocation}
        >
          Use my location
        </button>
      )}
      {status === "locating" && (
        <p className={styles.MyLocationPrompt__title}>Locating…</p>
      )}
      {(status === "denied" || status === "unavailable") && (
        <>
          <p className={styles.MyLocationPrompt__title}>
            Location not available
          </p>
          {status === "denied" && (
            <p className={styles.MyLocationPrompt__hint}>
              Allow location for this site in your browser or phone settings
            </p>
          )}
          {status === "unavailable" && (
            <button
              type="button"
              className={styles.MyLocationPrompt__button}
              onClick={requestMyLocation}
            >
              Try again
            </button>
          )}
          <Link
            href="/locations?search=1"
            className={styles.MyLocationPrompt__link}
          >
            Add a place
          </Link>
        </>
      )}
    </div>
  );
}
