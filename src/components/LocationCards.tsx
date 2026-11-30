"use client";

import { usePlayIntro } from "@/lib/useIntro";
import { useLocations } from "@/lib/useLocations";
import LocationCard from "./LocationCard";
import styles from "./LocationCards.module.css";

// The main screen's cards, side by side; they scroll sideways.
export default function LocationCards() {
  const locations = useLocations();
  const playIntro = usePlayIntro();

  return (
    <div className={styles.LocationCards}>
      {locations.map((location) => (
        <LocationCard
          key={location.id}
          location={location}
          playIntro={playIntro}
        />
      ))}
    </div>
  );
}
