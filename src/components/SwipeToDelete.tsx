"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import styles from "./SwipeToDelete.module.css";

const BUTTON_WIDTH = 80; // px, the Delete button
const START_DISTANCE = 10; // px before deciding: swipe or scroll

interface Props {
  name: string; // for "Delete Tokyo"
  disabled?: boolean; // while the row is being dragged: closes, no swipe
  onDelete: () => void;
  children: React.ReactNode; // the row (a link)
}

// Only one row is open at a time: opening one closes the previous one.
let closeOpenRow: (() => void) | null = null;

// A row that can be swiped left to reveal a Delete button (pointer
// events, no library). Releasing past half the button keeps it open;
// there's no full-swipe delete. Vertical movement is left to the page
// (touch-action: pan-y), and a swipe never follows the row's link.
export default function SwipeToDelete({
  name,
  disabled = false,
  onDelete,
  children,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [open, setOpen] = useState(false);
  // Being disabled (a drag starts) closes the row.
  const [wasDisabled, setWasDisabled] = useState(disabled);
  if (disabled !== wasDisabled) {
    setWasDisabled(disabled);
    if (disabled) setOpen(false);
  }
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    swiping: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  // While open: tapping elsewhere or scrolling closes it, and so does
  // opening another row.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    if (closeOpenRow && closeOpenRow !== close) closeOpenRow();
    closeOpenRow = close;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("scroll", close, {
      capture: true,
      passive: true,
    });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("scroll", close, true);
      if (closeOpenRow === close) closeOpenRow = null;
    };
  }, [open]);

  const restingOffset = open ? -BUTTON_WIDTH : 0;

  function onPointerDown(event: React.PointerEvent) {
    if (event.button !== 0) return;
    // A new gesture: a touch swipe sends no click, so clear the flag here.
    suppressClick.current = false;
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      swiping: false,
    };
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.id !== event.pointerId) return;
    if (disabled) {
      gesture.current = null; // a drag took over this gesture
      return;
    }
    const dx = event.clientX - g.x;
    const dy = event.clientY - g.y;

    if (!g.swiping) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < START_DISTANCE) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        gesture.current = null; // mainly vertical: the page scrolls
        return;
      }
      g.swiping = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    // Reduced motion: no sliding; it just opens or closes on release.
    if (!reducedMotion) {
      setDragOffset(Math.min(0, Math.max(-BUTTON_WIDTH, restingOffset + dx)));
    }
  }

  function onPointerEnd(event: React.PointerEvent) {
    const g = gesture.current;
    gesture.current = null;
    if (disabled || !g?.swiping || g.id !== event.pointerId) return;
    const offset = Math.min(0, restingOffset + event.clientX - g.x);
    setOpen(offset < -BUTTON_WIDTH / 2);
    setDragOffset(null);
  }

  // After a swipe, or while open, a tap doesn't follow the link (an open
  // row closes instead).
  function onClickCapture(event: React.MouseEvent) {
    if (suppressClick.current || open) {
      event.preventDefault();
      event.stopPropagation();
      if (!suppressClick.current) setOpen(false);
    }
    suppressClick.current = false;
  }

  const offset = dragOffset ?? restingOffset;

  return (
    <div ref={rootRef} className={styles.SwipeToDelete}>
      <button
        type="button"
        className={styles.SwipeToDelete__delete}
        aria-label={`Delete ${name}`}
        inert={!open}
        onClick={onDelete}
      >
        Delete
      </button>
      <div
        className={styles.SwipeToDelete__content}
        style={{ transform: offset ? `translateX(${offset}px)` : undefined }}
        data-dragging={dragOffset !== null || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClickCapture={onClickCapture}
        onDragStart={(event) => event.preventDefault()} // no native link drag
      >
        {children}
      </div>
    </div>
  );
}
