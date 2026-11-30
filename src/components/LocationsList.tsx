"use client";

import { useMemo, useRef } from "react";
import {
  Accessibility,
  AutoScroller,
  Cursor,
  Feedback,
  PreventSelection,
  type Draggable,
  type DragEndEvent,
} from "@dnd-kit/dom";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import type { Location } from "@/config/locations";
import { moveLocation, removeLocation } from "@/lib/locationsStore";
import { useLocations } from "@/lib/useLocations";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import LocationRow from "./LocationRow";
import SwipeToDelete from "./SwipeToDelete";
import styles from "./LocationsList.module.css";

interface Props {
  editing?: boolean; // remove buttons and drag handles instead of links
  onNothingToFocus?: () => void; // the last remove button went
}

// The locations list. My Location is always the first row. Places can be
// swiped left to delete; in edit mode every place gets a remove button
// and a drag handle instead (dnd-kit: touch, mouse and keyboard, with
// screen reader announcements).
export default function LocationsList({
  editing = false,
  onNothingToFocus,
}: Props) {
  const locations = useLocations();
  const places = locations.filter((l) => l.kind === "place");
  const listRef = useRef<HTMLUListElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  const plugins = useDragPlugins(places.length, reducedMotion);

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

  function onDragEnd({ operation: { source }, canceled }: DragEndEvent) {
    if (canceled || !isSortable(source)) return;
    if (source.index !== source.initialIndex) {
      moveLocation(String(source.id), source.index);
    }
  }

  const myLocationRow = locations
    .filter((l) => l.kind === "current")
    .map((location) => (
      <li key={location.id} className={styles.LocationsList__item}>
        <LocationRow location={location} editing={editing} />
      </li>
    ));

  if (!editing) {
    return (
      <ul ref={listRef} className={styles.LocationsList}>
        {myLocationRow}
        {places.map((location) => (
          <li key={location.id} className={styles.LocationsList__item}>
            <SwipeToDelete
              name={location.name}
              onDelete={() => removeLocation(location.id)}
            >
              <LocationRow location={location} />
            </SwipeToDelete>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <DragDropProvider plugins={plugins} onDragEnd={onDragEnd}>
      <ul ref={listRef} className={styles.LocationsList}>
        {myLocationRow}
        {places.map((location, index) => (
          <SortablePlace
            key={location.id}
            location={location}
            index={index}
            reducedMotion={reducedMotion}
            onRemove={() => remove(location.id, index)}
          />
        ))}
      </ul>
    </DragDropProvider>
  );
}

interface SortablePlaceProps {
  location: Location;
  index: number; // among the places
  reducedMotion: boolean;
  onRemove: () => void;
}

// A place row in edit mode: sortable, dragged only by its handle.
function SortablePlace({
  location,
  index,
  reducedMotion,
  onRemove,
}: SortablePlaceProps) {
  const { ref, handleRef, isDragging } = useSortable({
    id: location.id,
    index,
    data: { name: location.name },
    transition: reducedMotion ? null : undefined,
  });

  return (
    <li
      ref={ref}
      className={styles.LocationsList__item}
      data-dragging={isDragging || undefined}
    >
      <LocationRow
        location={location}
        editing
        onRemove={onRemove}
        dragHandleRef={handleRef}
      />
    </li>
  );
}

// dnd-kit's default plugins, with our announcements, and no drop
// animation when the user asked for less motion.
function useDragPlugins(placeCount: number, reducedMotion: boolean) {
  return useMemo(
    () => [
      Accessibility.configure({
        announcements: announcementsFor(placeCount),
        screenReaderInstructions: {
          draggable:
            "To reorder, press space to pick up. Use the arrow keys to move, space to drop, or escape to cancel.",
        },
      }),
      AutoScroller,
      Cursor,
      Feedback.configure({ dropAnimation: reducedMotion ? null : undefined }),
      PreventSelection,
    ],
    [placeCount, reducedMotion],
  );
}

// Screen reader texts, e.g. "Tokyo moved to position 2 of 4." Positions
// count the places (My Location stays first and isn't counted).
function announcementsFor(placeCount: number) {
  function name(source: Draggable | null): string {
    const data = source?.data as { name?: string } | undefined;
    return data?.name ?? "Place";
  }
  function position(index: number): string {
    return `position ${index + 1} of ${placeCount}`;
  }
  // Announce a move only when the position really changed (dnd-kit also
  // reports "drag over" right after picking up).
  let lastIndex = -1;

  return {
    dragstart({
      operation: { source },
    }: {
      operation: { source: Draggable | null };
    }) {
      if (!isSortable(source)) return undefined;
      lastIndex = source.index;
      return `Picked up ${name(source)}, ${position(source.index)}.`;
    },
    dragover({
      operation: { source },
    }: {
      operation: { source: Draggable | null };
    }) {
      if (!isSortable(source) || source.index === lastIndex) return undefined;
      lastIndex = source.index;
      return `${name(source)} moved to ${position(source.index)}.`;
    },
    dragend({
      operation: { source },
      canceled,
    }: {
      operation: { source: Draggable | null };
      canceled: boolean;
    }) {
      if (!isSortable(source)) return undefined;
      return canceled
        ? `Reordering cancelled. ${name(source)} is back at ${position(source.initialIndex)}.`
        : `${name(source)} dropped at ${position(source.index)}.`;
    },
  };
}
