"use client";

import { Check } from "react-feather";
import type { Place } from "@/lib/geocoding/types";
import type { PlaceSearch } from "@/lib/usePlaceSearch";
import styles from "./SearchResults.module.css";

interface Props {
  search: PlaceSearch;
  addedIds: string[]; // places already in the list get a check
  onSelect: (place: Place) => void;
}

// "Limburg, The Netherlands"; either part may be missing.
export function placeDetails(place: Place): string {
  return [place.region, place.country].filter(Boolean).join(", ");
}

export default function SearchResults({ search, addedIds, onSelect }: Props) {
  if (search.status === "idle") return null;
  if (search.status === "error") {
    return <p className={styles.SearchResults__message}>Search unavailable</p>;
  }
  if (search.status === "done" && search.results.length === 0) {
    return <p className={styles.SearchResults__message}>No results</p>;
  }

  return (
    <div className={styles.SearchResults}>
      <ul
        className={styles.SearchResults__list}
        aria-busy={search.status === "loading"}
      >
        {search.results.map((place) => {
          const details = placeDetails(place);
          const added = addedIds.includes(place.id);
          return (
            <li key={place.id} className={styles.SearchResults__item}>
              <button
                type="button"
                className={styles.SearchResults__button}
                aria-label={[place.name, details, added && "in your list"]
                  .filter(Boolean)
                  .join(", ")}
                onClick={() => onSelect(place)}
              >
                <span className={styles.SearchResults__text}>
                  <span className={styles.SearchResults__name}>
                    {place.name}
                  </span>
                  {details && (
                    <span className={styles.SearchResults__details}>
                      {details}
                    </span>
                  )}
                </span>
                {added && <Check aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className={styles.SearchResults__credit}>
        Location data:{" "}
        <a
          href="https://www.geonames.org/"
          target="_blank"
          rel="noopener noreferrer"
        >
          GeoNames
        </a>
      </p>
    </div>
  );
}
