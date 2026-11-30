# SPEC.md — rising-sun modernisation

This pass is **cleanup, upgrade and API swap only**: no new features
and no visible UI changes (apart from the Open-Meteo credit link).
Work through the steps in order. Each step should leave the app
building (`npm run build`) and working (`npm run dev`). Commit after
each step. Stop and ask if a step turns out bigger than described.

## Context and decisions

- This Next.js app is a **prototype** for a later native iOS app
  (possibly paid, App Store). Keep it simple. Don't over-engineer.
- **Weather provider: Open-Meteo** (free, no API key, non-commercial
  use only, same as the Go test project). The future paid iOS app will
  use Apple WeatherKit instead, so all provider-specific code lives in
  one module that can be swapped out.

---

## Step 1 — Housekeeping

- Delete the unused `src/components/SunInfo.tsx`, its CSS module and
  `src/components/TimeDisplay.tsx`.
- Remove commented-out code in `page.tsx`, `layout.tsx` and
  `LocationCard.tsx`.
- Make sure `.DS_Store`, `tsconfig.tsbuildinfo`, `.next/` and
  `.env*.local` are in `.gitignore`. Untrack any of them that are
  committed.
- `package.json` scripts: `dev` → `next dev`. Add
  `dev:lan` → `next dev -H 0.0.0.0` (replaces the hard-coded
  `192.168.2.89`).
- Replace the boilerplate README with a short one: what the app is,
  how to run it, which weather provider it uses.

## Step 2 — Upgrade to the latest Next.js

- Upgrade `next`, `react`, `react-dom`, the matching `@types/*`, and
  `eslint-config-next` to the latest stable versions. Use the official
  codemod: `npx @next/codemod@latest upgrade latest`.
- `next lint` no longer exists: switch `lint` to run ESLint directly
  with a flat config (`eslint.config.mjs`), and remove `.eslintrc.json`.
- Check `tsconfig.json` and `next.config.mjs` against the codemod's
  output.
- Check that the Netlify config still builds Next.js correctly
  (current Netlify Next.js runtime; `publish` setting; Node ≥ 20).
- Done when: `npm run build` and `npm run lint` pass with no errors,
  and both cards render.

## Step 3 — Switch to Open-Meteo, one call, behind our own route

Problem: the client calls weatherapi.com with an API key in the
browser bundle, then makes a second call to sunrise-sunset.org.

- **Provider module** `src/lib/weather/openMeteo.ts` exporting
  `getWeather(lat: number, lon: number): Promise<Weather>`. It is the
  only file that knows about Open-Meteo.
  - One request to `https://api.open-meteo.com/v1/forecast` with
    `current=temperature_2m,apparent_temperature`,
    `daily=sunrise,sunset`, `timezone=auto`, `forecast_days=1`.
  - Check the real response shape before mapping it. With
    `timezone=auto`, `daily.sunrise[0]`/`sunset[0]` are local times
    without an offset. Use `utc_offset_seconds` to turn them into full
    ISO 8601 strings with offset.
  - Fahrenheit is derived from Celsius, as in the Go project.
- **Shared type** in `src/lib/weather/types.ts`:
  ```ts
  interface Weather {
    timezone: string;      // IANA, e.g. "Asia/Tokyo"
    tempC: number;
    tempF: number;
    feelsLikeC: number;
    feelsLikeF: number;
    sunrise: string;       // ISO 8601 with offset
    sunset: string;        // ISO 8601 with offset
  }
  ```
  Place names do **not** come from the provider (Open-Meteo has no
  reverse geocoding). They come from the locations config (step 4).
- **Route** `src/app/api/weather/route.ts`:
  `GET /api/weather?lat=..&lon=..` → calls `getWeather`, returns
  `Weather` as JSON.
  - Validates `lat`/`lon`; clear 4xx/5xx on failure.
  - Caches ~10 minutes (route revalidation or `fetch` cache).
- Remove all weatherapi.com and sunrise-sunset.org code.
- Attribution: Open-Meteo data is CC BY 4.0. Add a small
  "Weather data by Open-Meteo.com" link in the page footer.
- **Manual (owner):** delete the old weatherapi.com key/account. The
  key is in git history.

## Step 4 — Refactor LocationCard

- Fetch from `/api/weather` instead of the provider.
- Replace `moment-timezone` with `Intl.DateTimeFormat`, using
  `timeZone` for the location's local time. Then remove the dependency.
- Simplify `DateTimeDisplay` to take a `Date` plus a `timeZone`
  instead of parsing ISO strings by hand.
- Fix the effect bug: the `setTimeout` cleanup is returned from inside
  the async function, so it never runs. Keep the clock interval and
  the reveal timer in separate, properly cleaned-up effects.
- Handle loading and error states visibly. Don't leave a card stuck
  on "Loading...".
- Move the hard-coded locations from `page.tsx` into
  `src/config/locations.ts`: an array of `{ name, lat, lon, unit }`,
  e.g. `{ name: "Tokyo", lat: 35.69, lon: 139.69, unit: "C" }`.
  The card shows `name` from the config.

## Step 5 — Verify

- `npm run build` and `npm run lint` are clean.
- Both cards show the correct name, local time, temperature,
  sunrise and sunset (same UI as before). Spot-check one location against a weather site.
- No weatherapi or sunrise-sunset references left in the code (docs may
  mention them).
- Open-Meteo attribution link is visible.
- PWA still installs (manifest + service worker load without errors).
- AGENTS.md still matches the code. Update it if not.

---

## Next: features (after this pass is merged)

Not part of this pass. Each will get its own spec section when we
start it.

- Feels-like as the headline temperature; actual temperature smaller.
  (The route already returns `feelsLikeC`/`feelsLikeF`.)
- Add/remove place cards from the UI.
- More features to be specified.

## Later

- 12h/24h toggle.
- Native iOS app with WeatherKit (separate project).
