"use client";

import { useLocations } from "@/lib/useLocations";
import LocationCard from "./LocationCard";
import styles from "./LocationCards.module.css";

// The main screen's cards, side by side; they scroll sideways.
export default function LocationCards() {
  const locations = useLocations();

  return (
    <div className={styles.LocationCards}>
      {locations.map((location) => (
        <LocationCard key={location.id} location={location} />
      ))}
    </div>
  );
}
