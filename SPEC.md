# SPEC.md — reorder locations and swipe-to-delete

Branch: `feature/reorder`. Work through the steps in order. Each step
should leave the app building (`npm run build`), linting
(`npm run lint`), testing (`npm test`) and working (`npm run dev`). Run
`npm run format` before committing. Commit after each step. Stop and
ask if a step turns out bigger than described.

## Goal

Like Apple's Weather app:

- **Reorder** in Edit List mode: each place row gets a drag handle on
  the right. My Location stays first and can't be moved. The main
  screen's card order follows the list.
- **Swipe-to-delete** in normal mode: swipe a place row to the left to
  reveal a red **Delete** button; tapping it deletes. No full-swipe
  delete (too easy to trigger by accident on the web, and there's no
  undo). My Location can't be swiped.

## Decisions

- Dependency approved by the owner: **dnd-kit**. There are two
  generations: the classic `@dnd-kit/core` + `@dnd-kit/sortable`, and
  the newer `@dnd-kit/react` (with `@dnd-kit/dom`, `@dnd-kit/helpers`).
  Use the one whose React peer range includes React 19 without
  `overrides` or `--legacy-peer-deps`, preferring the newer one if both
  fit. Note the choice in the commit message.
- Swipe is built without a library (pointer events).
- Deleting stays available through Edit List, so swipe is never the only
  way (accessibility).

---

## Step 1 — Reorder rule (pure, tested)

- `locationsList.ts`: `withLocationMoved(list, id, toIndex)` → the list
  with that place moved; returns the same list for an unknown id or an
  out-of-range index. Only places (My Location isn't in this list).
- `locationsStore.ts`: `moveLocation(id, toIndex)` stores the result,
  same notify/sync pattern as add/remove.
- Tests: move up, move down, first ↔ last, unknown id, out-of-range
  index, no duplicates or losses.

## Step 2 — Drag to reorder in Edit List

- In edit mode, each **place** row shows a drag handle (`Menu` or
  `MoreVertical` icon from `react-feather`, or a simple ≡) on the right,
  `aria-label="Reorder Tokyo"`. My Location's row has no handle and
  stays first.
- Dragging works with **touch** (iPhone), **mouse**, and **keyboard**
  (focus the handle, Space to pick up, arrow keys to move, Space to
  drop, Escape to cancel), with screen reader announcements (dnd-kit
  provides these; give them human texts like "Tokyo moved to position
  2 of 4").
- Only the handle starts a drag, so scrolling the list by touch still
  works. Use a short press delay or distance threshold for touch if
  needed.
- On drop: `moveLocation(...)`. The main screen's cards follow the new
  order.
- Respect reduced motion for the drop animation.

## Step 3 — Swipe-to-delete in normal mode

- On a **place** row (not My Location), a horizontal swipe to the left
  reveals a red **Delete** button (about 80 px wide) on the right.
- Implement with pointer events on the row:
  - start only when the movement is mainly horizontal (e.g. after
    ~10 px, horizontal distance > vertical); otherwise let the page
    scroll (`touch-action: pan-y` on the row)
  - release past half the button width → stays open; otherwise snaps
    back
  - a swipe must not also trigger the row's link (no navigation after a
    swipe)
- Only one row open at a time; tapping elsewhere, scrolling, or opening
  another row closes it.
- Tapping **Delete** → `removeLocation(id)`; the row disappears.
- The Delete button is a real `<button>`
  (`aria-label="Delete Tokyo"`), but hidden from tab order and screen
  readers while the row is closed.
- Mouse dragging also swipes on desktop, but that's a bonus; Edit List
  remains the main way there.
- Reduced motion: no slide animation, just show/hide.
- Disabled in edit mode (edit mode has its own remove buttons).

## Step 4 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm test`, `npm run build`, `npm run lint`, `npm run format` clean.
- With 3+ places: Edit List → drag the last place to the top (just
  below My Location) → main screen order matches. Reload: kept.
- Keyboard reorder works, with announcements (check with VoiceOver on
  the Mac if possible).
- Swipe a row left → Delete → gone. Short or vertical swipes don't
  open it and don't break scrolling. A swipe doesn't navigate.
- My Location: no handle, no swipe.
- On the iPhone via the Netlify preview: dragging by the handle and
  swiping both feel natural; scrolling the list still works.
- Update AGENTS.md: dnd-kit (which packages), the swipe component, the
  move rule.
