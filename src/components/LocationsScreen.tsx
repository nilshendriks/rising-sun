"use client";

import { useState } from "react";
import type { Place } from "@/lib/geocoding/types";
import { addLocation } from "@/lib/locationsStore";
import { useLocations } from "@/lib/useLocations";
import { usePlaceSearch } from "@/lib/usePlaceSearch";
import LocationSearch from "./LocationSearch";
import LocationsList from "./LocationsList";
import PlacePreview from "./PlacePreview";
import SearchResults from "./SearchResults";
import UnitMenu from "./UnitMenu";
import styles from "./LocationsScreen.module.css";

// The list page: title and ••• menu, the locations (or search results
// while searching), and the search field at the bottom.
export default function LocationsScreen() {
  const locations = useLocations();
  const [query, setQuery] = useState("");
  const search = usePlaceSearch(query);
  const [preview, setPreview] = useState<Place | null>(null);
  const addedIds = locations.map((location) => location.id);

  return (
    <>
      <header className={styles.LocationsScreen__header}>
        <h1 className={styles.LocationsScreen__title}>Locations</h1>
        <UnitMenu />
      </header>
      {search.status === "idle" ? (
        <LocationsList />
      ) : (
        <SearchResults
          search={search}
          addedIds={addedIds}
          onSelect={setPreview}
        />
      )}
      <LocationSearch
        query={query}
        onQueryChange={setQuery}
        onCancel={() => setQuery("")}
      />
      {preview && (
        <PlacePreview
          key={preview.id}
          place={preview}
          added={addedIds.includes(preview.id)}
          onAdd={() => {
            addLocation({ ...preview, kind: "place" });
            setQuery(""); // back to the list, new row at the bottom
          }}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
