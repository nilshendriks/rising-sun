# SPEC.md — place cards: search, add, remove; 12h/24h setting

Branch: `feature/place-cards`. Work through the steps in order. Each
step should leave the app building (`npm run build`), linting
(`npm run lint`) and working (`npm run dev`). Run `npm run format`
before committing. Commit after each step. Stop and ask if a step turns
out bigger than described.

## Goal

Follow Apple's Weather app (refs in `docs/settings/`), in Rising Sun's
own style:

- **Search** on the list page: a field at the bottom that moves up
  above the keyboard when focused. Results show name, region and
  country.
- Tapping a result opens a **preview**: the full card for that place
  (sun, temperature, time, sun times) with **Cancel** and **Add**.
- **Edit List** in the ••• menu: remove locations. No reordering yet
  (later round).
- The user's list is stored locally; Tokyo and Amsterdam are the
  default list until the user changes it.
- **12h / 24h** override in the ••• menu, like °C / °F.

Not in this round: "My Location" (needs location permission; own
round), reordering, swipe-to-delete.

## Decisions

- Location data comes from Open-Meteo's geocoding API
  (`https://geocoding-api.open-meteo.com/v1/search`), through our own
  route, like the weather. "Location data based on GeoNames": show a
  small credit near the search results, linking to geonames.org.
- A location has a `kind`: `"place"` for now. `"current"` (My Location)
  comes later and can never be removed. Until then, the **last**
  location can't be removed.
- No placeholder for My Location in the UI.
- Locations keep the existing shape (`id`, `name`, `lat`, `lon`,
  `timeZone`) plus `kind`, and for search results optionally `region`
  and `country` for display.

---

## Step 1 — Stored list behind `useLocations()`

- `Location` gets `kind: "place"` (type `"place" | "current"`, only
  `"place"` used now). Config entries get it too.
- Add `src/lib/locationsStore.ts`:
  - `localStorage` key `"rising-sun:locations"`: the user's list as
    JSON. Read safely (try/catch, validate each entry, drop invalid
    ones; if nothing valid, fall back to the default).
  - Default list = the config, used until the user adds or removes
    something.
  - `addLocation(location)`: appends; ignores a location whose `id` is
    already in the list.
  - `removeLocation(id)`: removes, except when it's the last location
    or `kind === "current"`; returns whether it removed.
  - In-tab notify and cross-tab sync (`storage` event), the same pattern
    as the unit override.
- `useLocations()` returns the stored list (or the default). Server
  snapshot: the default list, so the prerendered page shows the
  defaults (check there's no hydration mismatch when a stored list
  differs; render the stored list after mount if needed).
- Done when: the app behaves exactly as before with no stored list, and
  a hand-edited `localStorage` value (e.g. only Amsterdam) shows only
  that card and row.

## Step 2 — Geocoding route

- Provider module `src/lib/geocoding/openMeteo.ts` and route
  `GET /api/geocode?q=…`.
- `q` trimmed; fewer than 2 characters → empty result (no provider
  call). Request `count=8`, `language=en`.
- Normalised result per place:
  `{ id: "gn-<geonames id>", name, region?: admin1, country?, lat,
  lon, timeZone }`. Drop results without a `timezone`.
- Cache responses (e.g. one day). Clear 4xx/5xx on bad input or
  provider failure, like the weather route.

## Step 3 — Search on the list page

- A search field fixed at the **bottom** of the list page, placeholder
  "Search for a city", with a search icon. Safe-area aware (home
  indicator).
- When focused, it must sit **just above the iPhone keyboard**, like
  Apple's. Use the `visualViewport` API (`resize` / `scroll`) to
  position it; restore on blur.
- While the query has 2+ characters, the results replace the list
  (debounce ~250 ms; abort or ignore stale requests). Each result:
  name (bold) and "region, country" below it. Empty: "No results".
  Errors: "Search unavailable".
- Places already in the list are marked (e.g. a check) and still open
  the preview.
- A **Cancel** button next to the focused field clears the query,
  blurs, and shows the list again. Escape does the same.
- Small "Location data: GeoNames" credit with the results, linking to
  `https://www.geonames.org/`.
- Accessibility: the field has a label; results are a list of buttons
  with clear names ("Sittard, Limburg, Netherlands").
- **Owner checks this on an iPhone.** If the bottom field can't be made
  reliable there, stop and report; the fallback (field moves to the
  top while focused) is the owner's call, not an automatic switch.

## Step 4 — Preview before adding

- Tapping a result opens a full-screen preview (a native `<dialog>`,
  so Escape closes it): the real card for that place, with **Cancel**
  top left and **Add** top right, like Apple.
- The sun lives on the main page, not in `LocationCard`. Extract the
  sun (the `#sun` / `#fake-sun` pair and its styles) into a component
  that both the main screen and the preview use, so the preview looks
  like the real thing (blend mode included). The main screen must look
  exactly as before.
- Already in the list: show the preview without **Add** (just a close
  button).
- **Add**: `addLocation(...)`, close the preview, clear the search, and
  show the list with the new row at the bottom.
- The intro animation in the preview: the sun can simply be in place
  (no rise needed).
- The Open-Meteo data credit applies to the preview too.

## Step 5 — Edit List

- ••• menu gets **Edit List** at the top, above °C / °F (separator
  between groups, like Apple's).
- Edit mode on the list page:
  - each row shows a red remove button on the left
    (`aria-label="Remove Tokyo"`); rows are not links in edit mode
  - tapping remove removes the row right away (no confirm dialog)
  - the last remaining location has no remove button
  - the ••• button is replaced by **Done**, which ends edit mode
  - the search field is hidden in edit mode
- Removed locations disappear from the main screen too.

## Step 6 — 12h / 24h override

- ••• menu gets a third group: **12-hour** / **24-hour**, with a check
  on the active one, same pattern as °C / °F.
- Stored under `"rising-sun:hourCycle"` (`"h12"` / `"h23"`), merged in
  `usePreferences()` on top of the device default; same in-tab and
  cross-tab updates.
- Applies to the clock on the cards, the sun times, and the times in the
  list rows.

## Step 7 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm run build`, `npm run lint`, `npm run format` clean.
- Search "sitt" → Sittard (Limburg, Netherlands) → preview → Add → it's
  in the list and on the main screen; its card shows Europe/Amsterdam
  time and correct sun times.
- Search a place far away (e.g. "Honolulu") → time and sun times right
  for that zone.
- Edit List → remove Tokyo → gone from list and main screen; can't
  remove the last one; Done ends edit mode. Reload: changes kept.
- 12h / 24h and °C / °F switches work and survive a reload.
- Keyboard: search, results, preview buttons, edit buttons all
  reachable; Escape closes preview and search.
- On iPhone (home screen): search field above the keyboard; preview
  and edit mode look right; light and dark mode.
- Update AGENTS.md: locations store, geocoding route, `kind`, the
  12h/24h override, the shared sun component.
