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

  // A row's position among the rows with a remove button.
  function removableIndex(index: number): number {
    return locations.slice(0, index).filter((l) => l.kind === "place").length;
  }

  return (
    <ul ref={listRef} className={styles.LocationsList}>
      {locations.map((location, index) => (
        <li key={location.id} className={styles.LocationsList__item}>
          <LocationRow
            location={location}
            editing={editing}
            onRemove={
              // Every place can be removed; My Location never.
              location.kind === "place"
                ? () => remove(location.id, removableIndex(index))
                : undefined
            }
          />
        </li>
      ))}
    </ul>
  );
}
