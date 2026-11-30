"use client";

import { useRef } from "react";
import { removeLocation } from "@/lib/locationsStore";
import { useLocations } from "@/lib/useLocations";
import LocationRow from "./LocationRow";
import styles from "./LocationsList.module.css";

interface Props {
  editing?: boolean; // rows get remove buttons instead of links
  onNothingToFocus?: () => void; // the last remove button went
}

export default function LocationsList({
  editing = false,
  onNothingToFocus,
}: Props) {
  const locations = useLocations();
  const listRef = useRef<HTMLUListElement>(null);
  // The last location (and later "My Location") can't be removed.
  const canRemove = locations.length > 1;

  function remove(id: string, index: number) {
    if (!removeLocation(id)) return;
    // Keep keyboard focus in the list: the next row's remove button,
    // or the previous one when the last row went, or elsewhere.
    requestAnimationFrame(() => {
      const buttons =
        listRef.current?.querySelectorAll<HTMLButtonElement>("[data-remove]");
      if (buttons?.length) buttons[Math.min(index, buttons.length - 1)].focus();
      else onNothingToFocus?.();
    });
  }

  return (
    <ul ref={listRef} className={styles.LocationsList}>
      {locations.map((location, index) => (
        <li key={location.id} className={styles.LocationsList__item}>
          <LocationRow
            location={location}
            editing={editing}
            onRemove={
              canRemove && location.kind !== "current"
                ? () => remove(location.id, index)
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}
