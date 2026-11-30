"use client";

import { useLocations } from "@/lib/useLocations";
import LocationRow from "./LocationRow";
import styles from "./LocationsList.module.css";

export default function LocationsList() {
  const locations = useLocations();

  return (
    <ul className={styles.LocationsList}>
      {locations.map((location) => (
        <li key={location.id} className={styles.LocationsList__item}>
          <LocationRow location={location} />
        </li>
      ))}
    </ul>
  );
}
