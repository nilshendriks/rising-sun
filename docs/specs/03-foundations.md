# SPEC.md — foundations

Branch: `feature/foundations`. Work through the steps in order. Each
step should leave the app building (`npm run build`), linting
(`npm run lint`) and working (`npm run dev`). Run `npm run format`
before committing. Commit after each step. Stop and ask if a step turns
out bigger than described.

## Goal

Small groundwork before the bigger features (place cards, settings,
moon, themes): system font, the clock independent of the weather API,
correct sunrise/sunset around daylight-saving switches, no service
worker, tidy manifest/icons, and a complete Open-Meteo attribution.

No new features. Visible changes: the font, the clock appearing
immediately, and the licence link in the footer.

---

## Step 1 — System font

- Remove `next/font/google` / `Inter` from `src/app/layout.tsx`
  (import, `const inter`, and `className={inter.className}` on
  `<body>`).
- In `globals.css`: replace the `font-family: Inter, …` rule and the
  whole `@supports (font-variation-settings: normal)` block with
  `font-family: system-ui, -apple-system, sans-serif;` on `:root`.
  Keep `font-feature-settings` only if it still makes sense for the
  system font; otherwise remove it.
- Keep all existing font weights (750, 900, 500, 400, normal). SF has
  them on Apple devices.
- Done when: no request for a `.woff2` in the Network tab, no
  "preloaded but not used" warning in the console, and the app renders
  in SF on a Mac (check in DevTools → Elements → Computed → Rendered
  fonts).

## Step 2 — Remove the service worker

- Delete `src/components/ServiceWorkerRegistration.tsx` and
  `public/service-worker.js`, and remove its use from `layout.tsx`.
- It never registered (the `load` listener was added after `load` had
  fired), so there's nothing to unregister in browsers.
- Update AGENTS.md: the layout section mentions a service worker in
  `public/`.
- Done when: no references to `serviceWorker` or `service-worker` left
  in the code, and the app still works and can still be added to the
  home screen (manifest unaffected).

## Step 3 — Manifest and icon links

- `src/app/manifest.json` is a Next.js file convention: Next adds the
  `<link rel="manifest">` itself. `metadata.manifest` in `layout.tsx`
  likely adds a second one. Check the rendered `<head>`; keep exactly
  one manifest link (remove `metadata.manifest` if it duplicates).
- Same check for icons: `src/app/icon.png` and `src/app/apple-icon.png`
  are file conventions too, and `metadata.icons` may duplicate them.
  No duplicate icon links: one `rel="icon"` per file (`favicon.ico` and
  `icon.png` both stay) and one `rel="apple-touch-icon"`.
- Manifest icons: `icon-192x192.png` has `purpose: "maskable"` only,
  which means there's no regular ("any") 192 icon and Android may crop
  it. Set it to `"any"`. Only add a separate maskable entry if an icon
  with enough safe-zone padding exists; don't create new icon files.
- Done when: DevTools → Application → Manifest shows no errors or
  warnings about icons, and the `<head>` has no duplicate manifest or
  icon links.

## Step 4 — Time zone in the config; clock independent of the weather

- `src/config/locations.ts`: add `timeZone: string` (IANA) to
  `Location`, with `"Asia/Tokyo"` and `"Europe/Amsterdam"`.
- `LocationCard`: the clock uses `location.timeZone` and renders
  immediately, without waiting for the weather. The "Weather
  unavailable" message stays, under the clock.
- Clock updates **once per minute**, aligned to the start of the
  minute (a `setTimeout` to the next minute boundary, then every 60 s).
  Also update immediately when the page becomes visible again
  (`visibilitychange`), since browsers throttle timers in background
  tabs. Clean up all timers and listeners on unmount.
- Done when: the clock shows before the weather loads (test by
  throttling the network or temporarily breaking the API URL), and the
  minute changes at the real minute boundary.

## Step 5 — Sunrise/sunset correct around daylight-saving switches

Problem: `openMeteo.ts` adds the location's *current* UTC offset to
the local sunrise/sunset times. On a daylight-saving switch day, times
on the other side of the switch are an hour off.

- The route takes the time zone: `GET /api/weather?lat=..&lon=..&tz=..`.
  Validate `tz` as an IANA zone (e.g. `new Intl.DateTimeFormat("en",
  { timeZone: tz })` throws `RangeError` for invalid zones) → 400 if
  invalid.
- `getWeather(lat, lon, timeZone)` passes `timezone=<timeZone>` to
  Open-Meteo instead of `auto`, so the daily values follow the
  location's own days.
- Add `src/lib/time.ts` with a function that turns a local wall-clock
  time in a given zone (e.g. `"2027-03-28T07:15"`, `"Europe/Amsterdam"`)
  into an ISO 8601 string with the offset **valid at that moment**.
  Use `Intl` (e.g. `timeZoneName: "longOffset"`), no date libraries.
  Use it for sunrise and sunset; remove the `utc_offset_seconds`
  approach.
- `Weather` drops its `timezone` field; the card uses
  `location.timeZone` everywhere.
- Check with a quick script (not committed), Node 24:
  - `Europe/Amsterdam`, `2027-03-27T07:00` → `+01:00`;
    `2027-03-28T07:00` → `+02:00` (switch day).
  - `Europe/Amsterdam`, `2027-10-31T07:30` → `+01:00` (switch back).
  - `America/New_York`, `2027-11-07T06:30` → `-05:00`.
  - `Asia/Tokyo`, any time → `+09:00`.
- Done when: those cases pass, and the cards show the same sunrise and
  sunset times as before for today.

## Step 6 — Licence link in the credit

- Open-Meteo's licence (CC BY 4.0) asks for a link to the licence as
  well. Footer text becomes: `Weather data by Open-Meteo.com
  (CC BY 4.0)`, where `Open-Meteo.com` links to `https://open-meteo.com/`
  and `CC BY 4.0` links to `https://creativecommons.org/licenses/by/4.0/`.
  Both open in a new tab like the current link.
- Same small, quiet style as now.

## Step 7 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm run build`, `npm run lint`, `npm run format` clean.
- Compare with the current production site: same layout and behaviour;
  differences only in the font, the clock showing immediately, and the
  footer licence link.
- Both cards: correct local time, sunrise/sunset, flip still works.
- No `.woff2` requests; manifest without warnings; no service worker
  references.
- AGENTS.md matches the code (font, service worker, `timeZone` in the
  config, the route's `tz` parameter).
