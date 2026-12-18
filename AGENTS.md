# AGENTS.md — rising-sun

Small personal web app. It shows a few locations (currently Tokyo and
Amsterdam), each on a card with the local time, the temperature and
today's sunrise and sunset. It's built as a PWA, so it can be added to
an iPhone home screen.

This web app is a **prototype** for a later native iOS app. Favour
simple and clear over clever or "production-grade".

> Planned work lives in `SPEC.md`. Work through it step by step; it is
> the source of truth for the current change. Finished specs are
> archived in `docs/specs/` for reference only.

## Stack

- Node.js 24 (`.nvmrc`, `engines` in `package.json`, `netlify.toml`)
- Next.js (App Router) + React + TypeScript (strict)
- Plain CSS Modules, one `.module.css` next to each component
- System font (`system-ui`, SF on Apple devices); no web fonts
- Icons: `react-feather`
- Drag and drop (reordering in the list and in Edit List): dnd-kit, the newer
  generation — `@dnd-kit/react` + `@dnd-kit/dom`, pinned (0.x)
- Deployed on Netlify (`netlify.toml`)

## Layout

- `src/app/` — `layout.tsx`, `page.tsx` (main screen, the cards),
  global CSS, icons, manifest
- `src/app/locations/` — the locations list (`/locations`): search at
  the bottom (results open a preview with Add), and the ••• menu with
  Edit List (remove), °C / °F and 12-hour / 24-hour. Rows link to
  `/#<id>`, the card on the main screen
- `src/app/api/weather/` — our weather route
  (`/api/weather?lat=..&lon=..&tz=..`, `tz` an IANA zone), the only thing
  the UI calls for weather
- `src/app/api/geocode/` — our place search route (`/api/geocode?q=..`,
  results `{ id: "gn-<GeoNames id>", name, region?, country?, lat, lon,
timeZone }`)
- `src/lib/weather/` — provider code and the shared `Weather` type
- `src/lib/geocoding/` — place search provider code and the `Place` type
- `src/lib/format.ts` — display formatting: whole-degree temperatures,
  times, accessible temperature labels ("7 degrees Celsius")
- `src/lib/time.ts` — time zone helpers: local time → ISO 8601 with the
  right offset, local date, seconds until local midnight
- `src/lib/preferences.ts` — unit (C/F) and clock format (12h/24h) defaults
  from the device; `src/lib/usePreferences.ts` — the hook the UI asks.
  Choices made in the ••• menu are stored in `localStorage`
  (`"rising-sun:unit"`, `"rising-sun:hourCycle"`) and applied on top of
  the device defaults
- `src/lib/locationsStore.ts` — the user's places in `localStorage`
  (`"rising-sun:locations"`), with the config as the default list;
  `addLocation` / `removeLocation` (every place is removable, the last
  one too; `[]` is a valid stored list) / `moveLocation` (reorder;
  `withLocationMoved`), a thin wrapper around the pure
  rules in `src/lib/locationsList.ts`. `src/lib/useLocations.ts` — the
  hook: My Location first, then the places; pages get their locations
  only through it, never from the config directly
- My Location (`id: "current"`, `kind: "current"`, name "My Location"):
  always there, never removable, **not stored in the places list**. Its
  time zone is the device's own. State and rules in
  `src/lib/myLocationState.ts` (pure, tested: statuses `checking`,
  `idle`, `locating`, `ready`, `denied`, `unavailable`; rounding;
  15-minute refresh); `src/lib/myLocationStore.ts` runs them in the
  browser, `useMyLocation()` is the hook. The location prompt only
  comes from the "Use my location" / "Try again" buttons
  (`requestMyLocation()`); otherwise a new position is only fetched when
  permission is already granted (on open, and when visible again after
  15+ minutes). Coordinates are rounded to 2 decimals (~1 km) before
  they're used or stored (`"rising-sun:myLocation"`), and only go to our
  own weather route. No continuous tracking.
- `src/lib/usePlaceSearch.ts` — debounced place search via `/api/geocode`,
  ranked by `src/lib/rankPlaces.ts` (device time zone first, then
  population)
- `src/lib/useWeather.ts` — weather per location via `/api/weather`, shared
  by every card and row showing it: kept for the visit, refreshed when
  stale (`src/lib/weatherFreshness.ts`: older than 10 minutes or from an
  earlier local date) on becoming visible and on one timer per location
- `src/lib/useMinute.ts` — the current time, updated each minute
- `src/lib/useIntro.ts` — whether the main screen's intro (sun rising,
  names moving in) still has to play: once per visit, kept across
  client-side navigation, reset by a reload
- `src/config/locations.ts` — the `Location` types (`PlaceLocation`,
  always with coordinates; `CurrentLocation`, coordinates only once
  known) and the default places: Tokyo only (GeoNames id `gn-1850147`,
  as in search results)
- `src/components/` — UI components; `DataCredit` is the Open-Meteo
  credit used on every screen with weather data; `MainScreen` is the
  main screen's `<main>`, marked `data-intro="skip"` after the intro;
  `Sun` is the sun behind the cards (main screen and the preview);
  `PageDots` are the main screen's page dots (one per card, an arrow for
  My Location, none with one card; the card in view comes from
  `src/lib/activeCard.ts`);
  `MyLocationPrompt` is My Location's card without a position;
  `SwipeToDelete` (pointer events, no library) lets a place row be
  swiped left to a Delete button outside edit mode. Outside edit mode a
  place row can also be held still for 400 ms (touch and mouse) to lift
  and drag it (`LocationsList`). Edit List, with drag handles and
  keyboard reordering, is the main (and accessible) way to remove and
  reorder
- `public/` — static assets

## Weather data

- Provider: **Open-Meteo** (free, no key, non-commercial use only).
  The credit "Weather data by Open-Meteo.com (CC BY 4.0)" must stay
  visible, with links to open-meteo.com and the CC BY 4.0 licence.
- Only `src/lib/weather/<provider>.ts` knows about the provider. The
  rest of the app uses the `Weather` type and `/api/weather`. This is
  so the provider can be swapped (e.g. Apple WeatherKit later).
- The browser never calls a weather provider directly.
- One provider call per location. Add a second only for data the
  first can't provide. Exception: just after local midnight the cached
  forecast can still carry yesterday's sunrise and sunset (Next's data
  cache is stale-while-revalidate); then the same call is repeated once,
  uncached.
- Place search: Open-Meteo's geocoding API, the same way: only
  `src/lib/geocoding/<provider>.ts` knows it, the browser calls
  `/api/geocode`. The credit "Location data: GeoNames" (linking to
  geonames.org) stays visible with the search results.
- If a provider ever needs a key, it goes in an environment variable
  (`.env.local` / Netlify env vars). Never hard-code or commit it.

## Commands

- `npm run dev` — dev server on localhost
- `npm run dev:lan` — dev server reachable from a phone on the LAN
- `npm run build` — production build; run it before calling work done
- `npm run lint` — ESLint
- `npm run format` — Prettier, rewrites files in place
- `npm test` — unit tests (Vitest, `*.test.ts` next to the code)

## Conventions

- Formatting is handled by Prettier (`.prettierrc`) and
  `.editorconfig`. Don't restate or override them by hand.
- Components: function components with a typed `Props` interface.
- Default exports for components and Next.js files (pages, layouts and
  routes require them).
- Imports: use the `@/` alias for anything outside the current folder.
- Dates and times: use the built-in `Intl` / `Date` APIs, formatted
  in the location's own timezone. Don't add date libraries.
- Unit and clock format are app-wide preferences: get them from
  `usePreferences()`, never per location or hard-coded.
- Keep dependencies minimal. Ask before adding a new one.

## Working agreements

- Make small, focused changes. One SPEC step per commit where
  possible.
- Run `npm test` before committing. Add or update tests when changing
  logic in `src/lib/`.
- When code and this file disagree, flag it rather than silently
  following either one.
- Delete dead code instead of commenting it out.
- Small dead code (empty CSS rules, unused imports, commented-out code)
  in files the current step already touches: remove it in that step and
  mention it in the commit message. Dead code in other files: report
  it, don't fix it.
- `TODO.md` is the owner's personal list of manual tasks. Don't act
  on it or edit it.
