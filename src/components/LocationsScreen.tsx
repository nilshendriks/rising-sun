"use client";

import { useState } from "react";
import type { Place } from "@/lib/geocoding/types";
import { useLocations } from "@/lib/useLocations";
import { usePlaceSearch } from "@/lib/usePlaceSearch";
import LocationSearch from "./LocationSearch";
import LocationsList from "./LocationsList";
import SearchResults from "./SearchResults";
import UnitMenu from "./UnitMenu";
import styles from "./LocationsScreen.module.css";

// The list page: title and ••• menu, the locations (or search results
// while searching), and the search field at the bottom.
export default function LocationsScreen() {
  const locations = useLocations();
  const [query, setQuery] = useState("");
  const search = usePlaceSearch(query);

  function openPreview(place: Place) {
    void place; // the preview comes in the next step
  }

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
          addedIds={locations.map((location) => location.id)}
          onSelect={openPreview}
        />
      )}
      <LocationSearch
        query={query}
        onQueryChange={setQuery}
        onCancel={() => setQuery("")}
      />
    </>
  );
}
