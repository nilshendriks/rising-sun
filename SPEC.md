# SPEC.md — page dots

Branch: `feature/page-dots`. Work through the steps in order. Each step
should leave the app building (`npm run build`), linting
(`npm run lint`), testing (`npm test`) and working (`npm run dev`). Run
`npm run format` before committing. Commit after each step. Stop and
ask if a step turns out bigger than described.

## Goal

Like Apple's Weather app: the main screen shows small dots, one per
card, instead of the browser's scrollbar.

- The cards keep scrolling sideways with native CSS scroll snapping, as
  now. Only the indicator changes.
- **No scrollbar** on the cards, in any browser.
- **One dot per card**, in card order, centred near the bottom of the
  screen, above the Open-Meteo credit. The dot of the card in view is
  filled; the others are dimmed.
- **My Location's dot is a small location arrow** (react-feather
  `Navigation`), as in Weather.
- The active dot follows the scroll: swiping, `/#<id>` links from the
  list, and a reload all end with the right dot filled.
- **Tapping a dot** scrolls to that card (smoothly, unless the user
  prefers reduced motion).
- **Only one card: no dots.**

## Decisions

- No new dependency. Hiding the scrollbar is CSS
  (`scrollbar-width: none`, plus `::-webkit-scrollbar` for older
  Safari). Tracking the card in view needs a little JS: a scroll
  listener on the cards container (no polling, no timers).
- The card in view is the one whose centre is nearest the container's
  centre. A pure helper in `src/lib/` does that maths from the cards'
  offsets, so it can be unit tested (the 1rem gap between cards means
  "scrollLeft / width" isn't exact).
- The dots are buttons (44px tap target, small dot inside), labelled
  with the place name; the active one has `aria-current="true"`. They
  sit in a `nav` labelled "Places".
- The dots are fixed to the bottom of the screen (like the ••• button at
  the top), so they don't scroll with the cards.
- Many places: no shrinking or scrolling dots for now. With the usual
  handful of places they fit; revisit if it ever gets crowded.

---

## Step 1 — Hide the scrollbar

- `LocationCards.module.css`: hide the scrollbar on `.LocationCards`.
- Nothing else changes: swiping and snapping work as before.

## Step 2 — Which card is in view

- `src/lib/activeCard.ts`: a pure function that takes the container's
  scroll position and width and the cards' offsets and widths, and
  returns the index of the card nearest the centre. Clamp to the first
  and last card; return 0 for an empty list.
- Tests next to it: start, end, mid-swipe (nearest wins), with a gap
  between cards, one card, no cards.

## Step 3 — Page dots

- New `PageDots` component (+ `.module.css`): one button per location,
  `Navigation` icon for My Location, a dot for the others; filled when
  active, dimmed otherwise. Hidden when there's only one location.
- `LocationCards` keeps a ref to the container, works out the active
  index with the helper on scroll (and once on mount, for `/#<id>` and
  reloads), and renders `PageDots`. Tapping a dot scrolls that card
  into view.
- Place the dots above the credit, inside the safe area. Check on a
  phone (`npm run dev:lan`) that they don't clash with the credit or the
  sun times.

## Step 4 — Verify

- `npm test`, `npm run lint`, `npm run build`.
- In the browser: no scrollbar; swiping moves the filled dot; tapping a
  row in `/locations` opens the card with the right dot filled; tapping
  a dot moves to its card; one place → no dots; adding and removing
  places updates the dots.
- Update `AGENTS.md` (Layout: `PageDots`, `activeCard.ts`).
