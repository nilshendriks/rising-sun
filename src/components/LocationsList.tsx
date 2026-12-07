"use client";

import { useMemo, useRef } from "react";
import {
  Accessibility,
  AutoScroller,
  Cursor,
  Feedback,
  PointerActivationConstraints,
  PointerSensor,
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

// Normal mode: a place row lifts after being held still for 400 ms
// (touch and mouse alike). Moving more than 5 px first cancels the lift,
// leaving the movement to the swipe (horizontal) or the page (vertical).
// Never from a button (the Delete button behind the row). No keyboard
// sensor: Space and Enter on the row's link keep doing what links do.
const HOLD_TO_LIFT = [
  PointerSensor.configure({
    activationConstraints: () => [
      new PointerActivationConstraints.Delay({ value: 400, tolerance: 5 }),
    ],
    preventActivation: (event) =>
      event.target instanceof Element &&
      event.target.closest("button") !== null,
  }),
];

// The locations list. My Location is always the first row. Places are
// sortable rows (dnd-kit) in both modes. Normal mode: press and hold a
// row to drag it, or swipe it left to delete. Edit mode: every place gets
// a remove button and a drag handle instead (touch, mouse and keyboard,
// with screen reader announcements).
export default function LocationsList({
  editing = false,
  onNothingToFocus,
}: Props) {
  const locations = useLocations();
  const places = locations.filter((l) => l.kind === "place");
  const listRef = useRef<HTMLUListElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  // After a drag, the click that may follow doesn't follow the row's
  // link. Cleared on the next press or key.
  const suppressClick = useRef(false);

  const plugins = useDragPlugins(places.length, reducedMotion, editing);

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

  function onClickCapture(event: React.MouseEvent) {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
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

  return (
    <DragDropProvider
      plugins={plugins}
      onDragStart={() => (suppressClick.current = true)}
      onDragEnd={onDragEnd}
    >
      <ul
        ref={listRef}
        className={styles.LocationsList}
        onPointerDownCapture={() => (suppressClick.current = false)}
        onKeyDownCapture={() => (suppressClick.current = false)}
        onClickCapture={onClickCapture}
      >
        {myLocationRow}
        {places.map((location, index) => (
          <SortablePlace
            // A fresh sortable per mode: dnd-kit binds a row's sensors
            // when it mounts.
            key={`${location.id}:${editing ? "edit" : "list"}`}
            location={location}
            index={index}
            editing={editing}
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
  editing: boolean;
  reducedMotion: boolean;
  onRemove: () => void; // edit mode
}

// A sortable place row. Edit mode: dragged only by its handle (default
// sensors: pointer and keyboard), with a remove button. Normal mode: the
// whole row is dragged after a hold; it's a link that can also be swiped
// left to delete.
function SortablePlace({
  location,
  index,
  editing,
  reducedMotion,
  onRemove,
}: SortablePlaceProps) {
  const { ref, handleRef, isDragging } = useSortable({
    id: location.id,
    index,
    data: { name: location.name },
    sensors: editing ? undefined : HOLD_TO_LIFT,
    transition: reducedMotion ? null : undefined,
  });

  return (
    <li
      ref={ref}
      className={styles.LocationsList__item}
      data-dragging={isDragging || undefined}
    >
      {editing ? (
        <LocationRow
          location={location}
          editing
          onRemove={onRemove}
          dragHandleRef={handleRef}
        />
      ) : (
        <SwipeToDelete
          name={location.name}
          disabled={isDragging}
          onDelete={() => removeLocation(location.id)}
        >
          <LocationRow location={location} />
        </SwipeToDelete>
      )}
    </li>
  );
}

// dnd-kit's default plugins, with our announcements, and no drop
// animation when the user asked for less motion. Accessibility (button
// role, instructions, announcements) only in edit mode: there the drag
// handles are the keyboard way to reorder. In normal mode it would mark
// each row around its link as a "sortable" button.
function useDragPlugins(
  placeCount: number,
  reducedMotion: boolean,
  editing: boolean,
) {
  return useMemo(
    () => [
      ...(editing
        ? [
            Accessibility.configure({
              announcements: announcementsFor(placeCount),
              screenReaderInstructions: {
                draggable:
                  "To reorder, press space to pick up. Use the arrow keys to move, space to drop, or escape to cancel.",
              },
            }),
          ]
        : []),
      AutoScroller,
      Cursor,
      Feedback.configure({ dropAnimation: reducedMotion ? null : undefined }),
      PreventSelection,
    ],
    [placeCount, reducedMotion, editing],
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
