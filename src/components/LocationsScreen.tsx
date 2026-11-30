"use client";

import { useRef, useState } from "react";
import type { Place } from "@/lib/geocoding/types";
import { addLocation } from "@/lib/locationsStore";
import { useLocations } from "@/lib/useLocations";
import { usePlaceSearch } from "@/lib/usePlaceSearch";
import LocationSearch from "./LocationSearch";
import LocationsList from "./LocationsList";
import LocationsMenu from "./LocationsMenu";
import PlacePreview from "./PlacePreview";
import SearchResults from "./SearchResults";
import styles from "./LocationsScreen.module.css";

// The list page: title and ••• menu, the locations (or search results
// while searching), and the search field at the bottom. In edit mode:
// remove buttons, Done instead of •••, no search.
export default function LocationsScreen() {
  const locations = useLocations();
  const [query, setQuery] = useState("");
  const search = usePlaceSearch(query);
  const [preview, setPreview] = useState<Place | null>(null);
  const [editing, setEditing] = useState(false);
  // After Done, focus goes back to the ••• button.
  const [leftEditMode, setLeftEditMode] = useState(false);
  const doneRef = useRef<HTMLButtonElement>(null);
  // Places already in the list (My Location isn't a search result).
  const addedIds = locations
    .filter((location) => location.kind === "place")
    .map((location) => location.id);

  return (
    <>
      <header className={styles.LocationsScreen__header}>
        <h1 className={styles.LocationsScreen__title}>Locations</h1>
        {editing ? (
          <button
            ref={doneRef}
            type="button"
            className={styles.LocationsScreen__done}
            autoFocus
            onClick={() => {
              setEditing(false);
              setLeftEditMode(true);
            }}
          >
            Done
          </button>
        ) : (
          <LocationsMenu
            autoFocus={leftEditMode}
            onEditList={() => {
              setQuery(""); // edit the list, not search results
              setEditing(true);
            }}
          />
        )}
      </header>
      {editing || search.status === "idle" ? (
        <LocationsList
          editing={editing}
          onNothingToFocus={() => doneRef.current?.focus()}
        />
      ) : (
        <SearchResults
          search={search}
          addedIds={addedIds}
          onSelect={setPreview}
        />
      )}
      {!editing && (
        <LocationSearch
          query={query}
          onQueryChange={setQuery}
          onCancel={() => setQuery("")}
        />
      )}
      {preview && (
        <PlacePreview
          key={preview.id}
          place={preview}
          added={addedIds.includes(preview.id)}
          onAdd={() => {
            const { population, ...place } = preview;
            void population; // only for ranking search results
            addLocation({ ...place, kind: "place" });
            setQuery(""); // back to the list, new row at the bottom
          }}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
