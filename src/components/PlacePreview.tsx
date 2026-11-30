"use client";

import { useEffect, useRef } from "react";
import type { Place } from "@/lib/geocoding/types";
import DataCredit from "./DataCredit";
import LocationCard from "./LocationCard";
import Sun from "./Sun";
import styles from "./PlacePreview.module.css";

interface Props {
  place: Place;
  added: boolean; // already in the list: no Add, just Close
  onAdd: () => void;
  onClose: () => void; // after the dialog has closed (any way)
}

// Full-screen preview of a search result: the real card on the sun, with
// Cancel and Add. A modal <dialog>, so Escape closes it. The sun is in
// place (data-intro="skip"); no intro here.
export default function PlacePreview({ place, added, onAdd, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  function close() {
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.PlacePreview}
      aria-label={`${place.name} preview`}
      data-intro="skip"
      onClose={onClose}
    >
      {/* First, so the dialog focuses Cancel when it opens. */}
      <div className={styles.PlacePreview__actions}>
        <button
          type="button"
          className={styles.PlacePreview__button}
          onClick={close}
        >
          {added ? "Close" : "Cancel"}
        </button>
        {!added && (
          <button
            type="button"
            className={`${styles.PlacePreview__button} ${styles.PlacePreview__add}`}
            onClick={() => {
              onAdd();
              close();
            }}
          >
            Add
          </button>
        )}
      </div>
      <Sun>
        <div className={styles.PlacePreview__card}>
          <LocationCard
            location={{ ...place, kind: "place" }}
            playIntro={false}
          />
        </div>
      </Sun>
      <DataCredit className={styles.PlacePreview__credit} />
    </dialog>
  );
}
