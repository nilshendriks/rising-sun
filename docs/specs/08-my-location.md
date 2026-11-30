# SPEC.md — My Location

Branch: `feature/my-location`. Work through the steps in order. Each
step should leave the app building (`npm run build`), linting
(`npm run lint`), testing (`npm test`) and working (`npm run dev`). Run
`npm run format` before committing. Commit after each step. Stop and
ask if a step turns out bigger than described.

## Goal

Like Apple's "My Location": the weather where the device is, always the
first card and the first row, never removable.

- The browser asks for location **only when the user taps "Use my
  location"**, never on page load.
- Name: **"My Location"** (no place-name lookup yet).
- Allowed: weather, time and sun times for the device position.
- Not allowed / not available: My Location stays as a quiet invitation,
  on the main screen and in the list.
- My Location always exists and counts as the minimum: **all regular
  places can be removed**, including the last one.
- New users: My Location + **Tokyo** (Amsterdam leaves the defaults).
  Existing stored lists are kept; My Location is simply added in front.
- Position updates when the app opens, and when the app becomes visible
  again after 15+ minutes. Never continuous tracking.

## Decisions

- My Location is **not stored in the places list**. It's always present,
  composed in front of the places by `useLocations()`.
- Its time zone is the **device's own time zone**
  (`Intl.DateTimeFormat().resolvedOptions().timeZone`): you're there,
  and phones update it when travelling. No extra API call.
- Its id is `"current"`, `kind: "current"`, name `"My Location"`.
- Privacy: coordinates are rounded to 2 decimals (~1 km) before they're
  used or stored. They go only to our own weather route. The last known
  position is kept in `localStorage` so the next open shows weather
  quickly.
- Geolocation needs a secure origin: `localhost` and the Netlify preview
  work; `npm run dev:lan` over a LAN IP does **not** on a phone. Test on
  the phone via the preview.

---

## Step 1 — List rules and defaults

- `src/config/locations.ts`: default list becomes **Tokyo only**.
- `locationsList.ts`:
  - `withoutLocation`: any `"place"` can be removed, including the last
    one. `"current"` still can't.
  - `parseLocations`: an empty stored array (`[]`) is a valid choice
    ("all places removed") and must **not** fall back to the defaults.
    Invalid data still falls back to the defaults.
  - Entries with `kind: "current"` in stored data are dropped (My
    Location isn't stored in the list).
- Update the tests for these rules (the old "last one can't be removed"
  test changes) and add tests for the empty-array case.

## Step 2 — My Location state (pure logic + store)

- `src/lib/myLocationState.ts` (pure, tested):
  - status: `"checking"` (before the permission state is known),
    `"idle"` (not asked yet), `"locating"`, `"ready"`, `"denied"`,
    `"unavailable"` (error, timeout, unsupported)
  - `roundCoordinate(n)` → 2 decimals
  - `shouldRefreshPosition(lastUpdated, now)` → true after 15 minutes
  - parse/validate the stored last position
    (`{ lat, lon, updatedAt }`), safely
- `src/lib/myLocationStore.ts` (browser side, thin):
  - On startup: if a stored position exists, use it right away
    (`"ready"`). Check `navigator.permissions.query({ name:
    "geolocation" })` where available: `"granted"` → get a fresh
    position without any prompt; `"denied"` → `"denied"`; `"prompt"`
    → `"idle"` (unless a stored position exists). Without the
    Permissions API: `"idle"` unless a stored position exists.
  - `requestMyLocation()`: called from the button; `getCurrentPosition`
    with `enableHighAccuracy: false`, `timeout: 10000`, `maximumAge`
    15 minutes. Success → round, store, `"ready"`. Permission error →
    `"denied"`. Other errors → `"unavailable"` (keep a stored position
    if there is one).
  - Refresh on `visibilitychange` (visible) when `shouldRefreshPosition`
    and the permission is granted. No `watchPosition`.
  - Same subscribe/notify pattern as the other stores; server snapshot
    `"checking"`.
- `useMyLocation()` hook returns the state.

## Step 3 — Composed list

- `useLocations()` returns `[myLocation, ...places]`, where
  `myLocation` is `{ id: "current", kind: "current", name: "My
  Location", timeZone: <device zone>, lat, lon }` with the coordinates
  when `"ready"` (and without weather-usable coordinates otherwise; the
  card and row then show their invitation state).
- `useWeather` for `"current"`: the cache key includes the rounded
  coordinates, so a move of more than ~1 km fetches new weather; a
  tiny jitter doesn't.
- Search "already in list" check ignores `"current"`.

## Step 4 — My Location card (main screen)

- First card. Name "My Location" in the usual place.
- `"ready"`: the normal card (time, temperature with flip, sun times).
- `"checking"`: name and sun only, no button yet (avoids a flash of the
  invitation when permission is already granted).
- `"idle"`: the sun without a temperature, and a **"Use my location"**
  button where the temperature normally is. Tapping it calls
  `requestMyLocation()`.
- `"locating"`: "Locating…" (and the button disabled or hidden).
- `"denied"`: "Location not available", a one-line hint ("Allow
  location for this site in your browser or phone settings") and an
  **"Add a place"** link to the list with the search focused (e.g.
  `/locations?search=1`).
- `"unavailable"`: "Location not available" with **"Try again"** and
  "Add a place".
- Keep it quiet: same typography and colours as the rest of the card;
  buttons in the app's own style; 44 px tap targets.

## Step 5 — My Location row (list)

- First row, always. Name "My Location".
- `"ready"`: like the other rows (time, feels-like temperature); links to
  `/#current`.
- `"idle"`: a small "Use my location" button in the row (doesn't
  navigate).
- `"locating"`: "Locating…".
- `"denied"` / `"unavailable"`: "Not available" in secondary text; the
  row links to `/#current`, where the card explains.
- Edit mode: no remove button on this row.
- `/locations?search=1` focuses the search field on load.

## Step 6 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm test`, `npm run build`, `npm run lint`, `npm run format` clean.
- Fresh profile (or cleared site data): My Location (invitation) +
  Tokyo. No location prompt on load.
- Tap "Use my location": prompt; allow → My Location card with local
  weather, time, sun times. Reload: no prompt, weather shows quickly.
- Deny → quiet "not available" state; "Add a place" opens the list with
  search focused.
- Remove all places in Edit List: allowed; My Location stays; main
  screen shows only the My Location card.
- Chrome DevTools → Sensors → Location override (e.g. Tokyo) to test a
  move: weather follows after a refresh trigger.
- On the iPhone via the Netlify preview (home screen): the prompt, the
  card, the row; light and dark mode.
- Update AGENTS.md: My Location (not stored in the list, device time
  zone, rounding, states), the new defaults, "all places removable".
