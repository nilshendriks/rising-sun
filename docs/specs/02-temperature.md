# SPEC.md — feature: temperature display

Branch: `feature/temperature`. Work through the steps in order. Each
step should leave the app building (`npm run build`), linting
(`npm run lint`) and working (`npm run dev`). Run `npm run format`
before committing. Commit after each step. Stop and ask if a step turns
out bigger than described.

## Goal

The card shows the **feels-like** temperature as the main number, with
a small label saying what it is. Tapping it flips to the **actual**
temperature and back. Temperatures are shown as whole degrees.

## How the page is built (read before starting)

- The red sun is **one shared SVG** (`#sun` in `page.tsx`), not part of
  a card. A white `#fake-sun` sits on top with `mix-blend-mode:
  difference`; together they produce the red sun with a white number on
  it. The sun also pulses (`ScaleSun`, scale 1 → 1.5, 8s, infinite).
- Each `LocationCard` places its number (`TemperatureDisplay`)
  absolutely in the centre, over the shared sun. Cards scroll sideways.
- So the tap target and the flip animation belong to **each card's
  temperature block**, not to the sun SVG. The sun itself never flips.
- `#fake-sun` has `pointer-events: none`, so taps reach the cards.
  Keep it that way.

## Decisions

- Main number: feels-like. Secondary: actual, shown only after a tap.
- Label under the number: `feels like` or `actual`. Always visible.
- Tap works even when both values round to the same number: the label
  changes, the number stays the same. Never disable the tap.
- Flip state is per card, not remembered: every load starts on
  feels-like.
- Rounding: to the nearest whole degree, for display only. The API
  route and `Weather` type keep decimals.

---

## Step 0 — Pin the Node.js version

- Use Node.js **24** everywhere. Decision: 24 is maintenance LTS
  (security fixes until April 2028), not the active LTS (that's 26
  since October 2026). It's chosen because it matches the owner's local
  Node (v24.20.0) and outlives this prototype. Don't switch to 26.
  - add `.nvmrc` containing `24`
  - `netlify.toml`: `NODE_VERSION = "24"`
  - `package.json`: `"engines": { "node": ">=24" }`
- Check the local version with `node -v`. If it's not 24, stop and
  tell the owner rather than working around it.
- Done when: `npm ci` (or `npm install`), `npm run build` and
  `npm run dev` work on Node 24. The Netlify preview for this branch
  builds on Node 24 (check the deploy log).

## Step 1 — Whole-degree formatting

- Add `src/lib/format.ts` with
  `formatTemperature(value: number): string`, using
  `Intl.NumberFormat("en-US", { maximumFractionDigits: 0,
  signDisplay: "negative" })`, so -0.4 shows as `0`, not `-0`.
- Use it in `TemperatureDisplay`. Keep the current markup and look;
  only the number changes, plus one fix: remove the literal space
  between `{temperature}` and the `°` span in the JSX, so it reads
  `10°`, not `10 °`. Keep the span (lighter weight for `°`). If the
  `°` then touches the number visually, add a small `margin-left` on
  the span rather than a space.
- Done when: the card shows a whole number. Check a few values in
  the browser console or a quick script: `9.5 → 10`, `9.4 → 9`,
  `-0.4 → 0`, `-2.5 → -3`.

## Step 2 — Feels-like as the main number, with label

- `TemperatureDisplay` props become `{ feelsLike: number; actual:
  number }`, already in the card's unit. `LocationCard` picks C or F
  values from `weather` based on `location.unit`. Drop the old
  `temp_c` / `temp_f` / `unit` props.
- Show `feelsLike` as the big number, with a small label `feels like`
  directly under it. (Superseded by step 2.1: label above, left-aligned.)
- The label is part of the temperature block, so it gets the same
  blend-mode treatment as the number and stays readable on the sun.
  Size about `clamp(14px, 3.5vmin, 20px)`, same font, normal weight.
- Check it while the sun pulses (scale 1.5) and in dark mode: label
  and number must stay readable throughout.

## Step 2.1 — Label above the number, left-aligned

Design decision after seeing step 2: "feels like" / "7°" reads as one
phrase top to bottom, and a left-aligned label looks like a caption
attached to the number.

- Move the label **above** the number.
- Left-align the label with the **left edge of the number** (not
  centred). Big bold digits have side bearing, so nudge the label a few
  pixels (e.g. `padding-left`) until it lines up optically with the
  digit. Check with `7°`, `12°` and `-3°`.
- The **number stays exactly where it is now** (centred on the sun).
  Only the label moves, so don't let the label shift the number down,
  e.g. position it relative to the number instead of stacking it in the
  flow.
- Steps 3 and 4 use this layout for both labels (`feels like` and
  `actual`).
- Check again while the sun pulses and in dark mode.

## Step 2.2 — Heavier label

The label looks thin and faint next to the heavy number on a phone.

- `.TemperatureDisplay__label`: `font-weight: 500` (was `normal`).
  Size unchanged.
- Re-check the optical left alignment from step 2.1; a heavier weight
  can shift it slightly.

## Step 2.3 — Readable red text in dark mode

The red date/time under the city name is hard to read on black: it's
weight 300 and `#ec0018` on black is only about 4.6:1 contrast.

- Add one text-colour variable in `globals.css`, e.g.
  `--color-text-red`:
  - light mode: `var(--color-jp-red-2-aa)` (unchanged look)
  - dark mode (inside the existing `prefers-color-scheme: dark`
    block): a lighter red, starting point `#ff5a67` (about 7:1 on
    black). Adjust if needed, but keep it clearly red and at least
    7:1 on `#000`.
- Use that variable for all red text: `DateTimeDisplay.module.css`
  and `.LocationCard__suninfo div` in `LocationCard.module.css`.
  Sun-time icons follow automatically (they use `currentColor`).
- `.LocationCard__time`: `font-weight: 400` (was `300`), in both
  modes.
- Don't change the sun's own red.
- Check light mode looks the same apart from the date weight, and dark
  mode date and sun times are clearly readable.

## Step 3 — Tap to flip (no animation yet)

- The temperature block becomes a `<button type="button">` with
  browser button styling reset (no border, background or padding; same
  look as before). Keep its position exactly centred on the sun.
- Local state in `TemperatureDisplay` (or `LocationCard`):
  `showActual`, default `false`. Click toggles it.
- Shows `actual` + label `actual` when toggled, `feelsLike` +
  `feels like` otherwise.
- Accessibility:
  - `aria-label`, e.g. "Feels like 7 degrees. Show actual temperature."
    / "Actual 10 degrees. Show feels-like temperature."
  - Works with keyboard (Enter/Space, native to `<button>`).
  - Visible `:focus-visible` outline that stays readable on the sun.
- Done when: tapping toggles per card only, and both cards work.

## Step 4 — Flip animation

- On toggle, rotate the temperature block around its vertical axis:
  0° → 90°, swap the content, 90° → 0°. About 400 ms total, ease-in-out.
- Rapid repeated taps must not leave it in a broken state, e.g.
  mid-rotation or with the wrong label. Ignore taps during the
  animation, or restart it cleanly.
- `@media (prefers-reduced-motion: reduce)`: no rotation; the content
  swaps instantly.
- Don't touch the sun's own animations.

## Step 5 — Verify

- One-off cleanup first, in its own commit: remove all commented-out
  CSS (the leftover Next.js template block in `page.module.css`,
  `#sky *` and the commented `fill` in `globals.css`, and similar), and
  empty rules such as `.LocationCard__sunrise {}` /
  `.LocationCard__sunset {}`. No visual change.

- `npm run build`, `npm run lint` and `npm run format` are clean.
- Both cards: feels-like shown on load with label; tap flips to actual
  and back; per card only; whole degrees everywhere.
- Same-value case: when both values round to the same number, the
  label still changes on tap. Test it by temporarily hard-coding equal
  values, then revert.
- Keyboard: Tab to the temperature, Enter/Space flips it, focus ring
  visible.
- Reduced motion (macOS: Accessibility → Display → Reduce motion): no
  rotation.
- Light and dark mode, during the sun's pulse: everything readable.
- Update AGENTS.md if anything in it no longer matches.
