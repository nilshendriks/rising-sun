# SPEC.md — locations list and unit setting

Branch: `feature/locations-list`. Work through the steps in order. Each
step should leave the app building (`npm run build`), linting
(`npm run lint`) and working (`npm run dev`). Run `npm run format`
before committing. Commit after each step. Stop and ask if a step turns
out bigger than described.

## Goal

Follow the structure of Apple's Weather app (owner's references:
`docs/settings/`), in Rising Sun's own style:

- Main screen: a **list button, top right**.
- It opens a **locations list page** (`/locations`): one row per
  location with name, local time and the feels-like temperature.
  Tapping a row goes back to the main screen, at that location's card.
- The list page has a **••• button, top right**, with a small menu:
  **°C Celsius** / **°F Fahrenheit**, checkmark on the active one.
  Choosing one stores an override; until then the device default from
  `usePreferences()` applies.

Read-only list for now: no adding, removing or reordering (that's the
place cards feature, which will add "Edit list" and search here).

## Design decisions

- Own style, Apple's structure. Don't imitate UIKit visuals (no iOS
  grey grouped backgrounds, no fake blur). Use the existing look:
  system font, white/black background following the device,
  `--color-text-red` for secondary text where it fits, generous spacing.
- Icons from `react-feather` (already a dependency): `List` for the
  list button, `MoreHorizontal` for •••, `Check` for the checkmark.
- Tap targets at least 44×44 px.
- Respect the iPhone safe areas in home-screen mode
  (`env(safe-area-inset-top)` / `-right`); the viewport needs
  `viewport-fit=cover` for those to apply. Check `layout.tsx`.
- The number shows only `°`. The unit is named in accessible labels
  ("7 degrees Celsius") and in the menu.
- The Open-Meteo credit (with licence link) appears on every screen that
  shows weather data, so on the list page too.

---

## Step 1 — Shared building blocks (no visible change)

- Extract the minute clock from `LocationCard` into
  `src/lib/useMinute.ts` (same behaviour: minute boundary +
  `visibilitychange`, server snapshot `null`).
- Extract the weather fetching into `src/lib/useWeather.ts`:
  `useWeather(location)` → `{ weather, error }`, same behaviour as now
  (cancel on unmount, same URL and params).
- Extract the footer credit from `page.tsx` into
  `src/components/DataCredit.tsx`, so both pages can use it.
- Add an `id` (URL-safe slug, e.g. `"tokyo"`) to `Location` and both
  config entries. Each `LocationCard` root gets that `id` as its DOM
  `id`.
- Add `src/lib/useLocations.ts`: `useLocations()` returns the list of
  locations. For now it simply returns the config. The main page and
  the list page get their locations **only** through this hook, never by
  importing the config directly. The place cards feature will later
  change only this hook (stored list, with the config as the default).
  (If `page.tsx` stays a server component, make the card grid a small
  client component that calls the hook.)
- Done when: the main screen looks and behaves exactly as before.

## Step 2 — List button on the main screen

- A `List` icon button, fixed **top right**, above the cards (cards
  scroll beneath it). Link to `/locations` (Next.js `<Link>`).
- `aria-label="Locations"`. Quiet style: same text colour as the city
  name, no background, no border.
- Must not be affected by the sun's blend mode (it sits in a corner,
  but check at the sun's 1.5× pulse) and must stay tappable.
- Safe-area aware: offset by `env(safe-area-inset-top)` /
  `env(safe-area-inset-right)` plus the normal padding.

## Step 3 — Locations list page

- `src/app/locations/page.tsx`. Title **"Locations"** top left (large,
  bold, like the city names), ••• button top right (step 4).
- One row per location, in config order:
  - left: name (bold) and local time below it (from `useMinute`, in the
    preferred hour cycle)
  - right: feels-like temperature, rounded (`formatTemperature`), in
    the preferred unit, large
  - the whole row is a link to `/#<id>`; `aria-label` like
    "Tokyo, 19:01, feels like 7 degrees Celsius"
- Rows: simple dividers or spacing, no card/blur imitation.
- Loading: show the name and time immediately; temperature `–` until
  loaded. Error: `–` and no crash.
- `DataCredit` at the bottom.
- Navigating to `/#tokyo` must bring the Tokyo card into view on the
  main screen (the cards scroll sideways with scroll-snap). Check that
  this works with client-side navigation from the list; if the browser
  doesn't scroll the horizontal container by itself, scroll the card
  into view on load when the hash matches a card.
- Browser back from the list returns to the main screen as normal.

## Step 4 — ••• menu with °C / °F

- `MoreHorizontal` button, fixed top right of the list page,
  `aria-label="More"`, safe-area aware like the list button.
- Opens a small menu using the native **`popover`** attribute
  (light-dismiss: tap outside or Escape closes it). Position it with
  plain fixed positioning just below the button (no CSS anchor
  positioning needed, since the button itself is fixed).
- Two items: `°C  Celsius` and `°F  Fahrenheit`, each with a checkmark
  column; the active unit has the check. Use `role="menu"` /
  `role="menuitemradio"` with `aria-checked`.
- Selecting an item sets the override (step 5) and closes the menu.
- Menu style: own style, light/dark following the device, subtle border
  or shadow, rounded corners. No imitation of iOS blur.

## Step 5 — Stored unit override

- `src/lib/preferences.ts` (or a small new module): store the unit
  override in `localStorage` under `"rising-sun:unit"` (`"C"` or
  `"F"`); read it safely (try/catch, ignore invalid values).
- `usePreferences()` returns the device defaults with the stored unit
  on top when present. It updates immediately in the same tab after
  choosing (e.g. a small in-memory notify), and across tabs via the
  `storage` event.
- No "automatic" item in the menu (Apple doesn't have one either):
  without a stored choice, the device default applies.
- Accessible labels on the temperature (`TemperatureDisplay`) now name
  the unit: "Feels like 7 degrees Celsius. Show actual temperature."

## Step 6 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm run build`, `npm run lint`, `npm run format` clean.
- Flow: main → list button → list → tap Amsterdam → main screen shows
  the Amsterdam card. Same for Tokyo.
- ••• → Fahrenheit → list and cards show °F (including after reload);
  ••• → Celsius → back to °C. With a second tab open, the change
  carries over.
- Keyboard: list button, rows, ••• and menu items reachable with Tab;
  Escape closes the menu; focus visible everywhere.
- Light and dark mode; home-screen mode on iPhone: buttons not under the
  status bar.
- Update AGENTS.md: new routes and modules (`/locations`, `useMinute`,
  `useWeather`, `DataCredit`, unit override in `localStorage`).
