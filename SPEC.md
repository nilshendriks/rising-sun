# SPEC.md — press and hold to reorder

Branch: `feature/reorder-long-press`. Work through the steps in order.
Each step should leave the app building (`npm run build`), linting
(`npm run lint`), testing (`npm test`) and working (`npm run dev`). Run
`npm run format` before committing. Commit after each step. Stop and
ask if a step turns out bigger than described.

## Goal

Like Apple's Weather app: reorder places in the normal list too, not
only in Edit List, without any visible handles.

- **Press and hold** a place row (400 ms) → it lifts (slightly larger,
  with a shadow) → drag up or down → release to drop. The main screen's
  card order follows the list.
- Everything else stays as it is:
  - a quick **tap** opens the card (`/#<id>`)
  - a **horizontal swipe** reveals Delete
  - a **vertical flick** scrolls the page
- My Location can't be lifted and stays first.
- Edit List keeps its drag handles and keyboard reordering, and stays
  the main (and accessible) way to reorder.

## Decisions

- No new dependency: dnd-kit's `PointerSensor` (`@dnd-kit/dom`)
  supports a per-draggable activation constraint (hold delay with a
  movement tolerance).
- **Hold to lift for touch and mouse alike**: 400 ms, tolerance about
  5 px. Moving further than that before the 400 ms cancels the lift, so
  the movement goes to the swipe (horizontal) or the page (vertical). On
  desktop this keeps a horizontal mouse drag as the swipe.
- No keyboard reordering in normal mode: rows are links there, and Space
  and Enter keep doing what links do. Keyboard reordering stays in Edit
  List.
- No haptics (`navigator.vibrate` doesn't exist on iOS).
- dnd-kit's Accessibility plugin (button role, instructions,
  announcements) only in Edit List: in the normal list it would make
  each row around its link a "sortable" button with an extra tab stop.
  (Decided in step 1.)

---

## Step 1 — One sortable list for both modes (refactor, no visible change)

- `LocationsList`: the `DragDropProvider` wraps the list in both modes,
  not only in edit mode.
- `SortablePlace` serves both modes:
  - **edit mode:** dragged by its handle only, with the current sensors
    (pointer and keyboard), as now
  - **normal mode:** the row is the drag source (no handle), wrapped in
    `SwipeToDelete`
- Normal-mode dragging stays **switched off** in this step (e.g.
  `disabled` on the sortable), so nothing changes for the user yet.
- The announcements and plugins stay as they are.

## Step 2 — Press and hold to reorder in normal mode

- Switch normal-mode dragging on, with only the `PointerSensor` and the
  hold constraint (400 ms, ~5 px tolerance), for every pointer type.
- The swipe and the drag never both run:
  - once a drag has started, `SwipeToDelete` ignores that gesture (no
    sliding, no opening)
  - an open row closes when a drag starts
- No navigation after a drop: the click after a drag doesn't follow the
  row's link (touch and mouse).
- iOS:
  - `-webkit-touch-callout: none` and `user-select: none` on the place
    rows, so a long press doesn't show the link preview or select text
  - once a row has lifted, moving the finger drags the row and does
    **not** scroll the page. This is the riskiest part: check it on
    the iPhone first, and stop and ask if it needs more than a small
    fix
- Lifted look: slightly scaled, with a shadow (CSS on
  `data-dragging`). Reduced motion: no scale animation and no drop
  animation (as in edit mode).
- On drop: `moveLocation(...)` (existing, tested). No new logic in
  `src/lib/`; add tests only if a pure helper does come up.

## Step 3 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm test`, `npm run build`, `npm run lint`, `npm run format` clean.
- With 3+ places, in the normal list (not Edit List):
  - hold the last place → drag to the top (just below My Location) →
    drop → the main screen order matches; reload: kept
  - a quick tap still opens the card
  - a swipe left still reveals Delete; a swipe doesn't lift the row
  - scrolling the list by touch isn't slowed or blocked
  - My Location can't be lifted, and nothing can be dropped above it
  - after a drop, no navigation
- Desktop: hold with the mouse → drag works; a quick click navigates; a
  horizontal mouse drag still swipes.
- Edit List: handles and keyboard reordering still work, with
  announcements.
- On the iPhone via the Netlify preview: no link preview or text
  selection on long press, the page doesn't scroll while a row is
  lifted, and the whole thing feels natural.
- Update AGENTS.md: reordering by press and hold in the normal list;
  Edit List stays the main (and accessible) way.
