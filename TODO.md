# TODO (owner only — manual tasks, not for agents)

- [x] Regenerate the old weatherapi.com API key (done; no account delete option found)
- [x] Netlify deploy previews work for PRs
- [x] Modernisation merged into `main`
- [x] Temperature feature tested on phone; Netlify builds on Node 24
- [ ] Before the next spec: have Claude Code run `npx modern-web-guidance@latest legacy-scan` once (read-only, change nothing) and bring the results here to decide what goes in the spec. Skip installing the plugin unless the web version lives on.
- [ ] Decide and list the next features (after temperature display: add/remove place cards, ...)
- [ ] Later: get an Apple Developer Program membership for the iOS app

## Decided (for the next spec)

- Font: switch from Inter (loaded via `next/font`) to the system font stack (`system-ui, -apple-system, sans-serif`). SF on Apple devices, nothing downloaded, matches the future iOS app. Also remove the `Inter` / `InterVariable` font-family rules (and the `@supports` block) in `globals.css`; this also fixes the DevTools warning about the preloaded Inter woff2 not being used.

- Locations config gets an IANA `timeZone` per location (e.g. `"Asia/Tokyo"`). The clock can then show without waiting for the weather API, and sunrise/sunset can get the correct offset per time from it (fixes the DST issue below).
- Clock: update once per minute, aligned to the start of the minute, instead of every second (only hours and minutes are shown).
- Service worker: remove it for now (`ServiceWorkerRegistration`, `public/service-worker.js`). It never registered anyway; "add to home screen" works without it. Real offline support would be its own feature later.
- Open-Meteo credit: add a link to their licence (CC BY 4.0) next to the existing credit link.
- These "Decided" items together form the next spec ("foundations"), after the legacy-scan results are in.

## To discuss (before speccing features)

- Daylight saving time: sunrise/sunset get the location's *current* UTC offset (`utc_offset_seconds` in `openMeteo.ts`). On a DST switch day, times on the other side of the switch are off by an hour. Fine for the prototype; fix properly (e.g. derive the offset per time from the IANA timezone) later or in the iOS app.
- Data attribution as part of the design, not an afterthought:
  - Open-Meteo (now): link must be *next to* the data. Their licence (CC BY 4.0) also asks for a link to the licence; the current footer only links to open-meteo.com.
  - WeatherKit (iOS app): Apple Weather mark + legal link required. Placement rules are vague and App Review has rejected an About-page-only approach, so plan for it on the main screen.
- User-added place cards (big feature, later): place name → geocoding (Open-Meteo geocoding API on web, as in the Go project; MapKit on iOS) gives name, coordinates and timezone, so the location shape stays `{ name, lat, lon, timeZone }`. The config becomes the default list; user cards need storage (localStorage on web, device/iCloud on iOS).
- Temperature unit (C/F): now hard-coded per location (`unit: "C"` in the config). The unit is about the reader, not the place, so make it one app-wide setting. Default from the device: on iOS the system's own temperature setting (Language & Region); on web a guess from `navigator.language` region (F for US and a few others, C elsewhere). Later an in-app switch to override.
- Accessibility round (mainly for the iOS app later; the prototype already has a few basics: the temperature is a real button with a spoken label, reduced motion is respected, red text meets 7:1 in dark mode). For iOS: VoiceOver labels and order, Dynamic Type (text scales with the user's size setting), Reduce Motion, contrast, test with Xcode's Accessibility Inspector and on a real device with VoiceOver on.

- Settings screen (later, web and iOS): user overrides on top of device defaults. Candidates so far:
  - Temperature unit: C / F (default from the device, see above)
  - 12h / 24h clock (also default from the device)
  - Possibly: managing place cards, an About/credits page (in addition to, not instead of, the on-screen data attribution)
  - Theme (brainstorm): default → 3D faceted; flat → the current look; kookizu tribute → later. Mostly changes how the sun is drawn; the shared-sun + blend-mode setup and the flip must work in every theme.

### Design ideas

- Moon at night: show a moon instead of the sun when it's night at the location (sunset → sunrise, data already available). Open questions:
  - The sun is one shared SVG for all cards; day in one city and night in another can't share it. Per-card sun, or the shared sun changes while swiping? Affects the flip and the blend-mode effect.
  - Plain moon or real moon phase? Web: calculate the phase locally (Open-Meteo has no moon data as far as known). iOS: WeatherKit provides moon phase and moonrise/moonset.
  - Night look per card (dark card at night), separate from or replacing device dark mode? Owner's current view: light/dark follows the device setting, app-wide; leaning towards not changing that per card. Undecided, for later.
  - Colour: pale white/silver moon, same restraint as the red sun.
- 3D faceted theme: a flat-shaded, faceted polygon sun (low-poly look), in seasonal colours. Season follows the location's hemisphere (Tokyo and Sydney have opposite seasons). Owner has visual references; collect them (e.g. `docs/references/`) when this gets designed.
- Promo video (later, around the iOS launch): a short, cool video of the app. Useful as an App Store app preview (short, portrait, device-sized; check Apple's current specs then) and for social/website. Show the sun rising, the flip, the cards.
- Kookizu tribute theme (later): tribute to the designer "Kookizu", whose work the owner admired. Style cues: soft rounded 3D shapes, matte finish, pastel colours, cosy materials (knit, felt), sleepy kawaii faces. Sun idea: soft, round, squishy sun, maybe closed eyes at night (links to the moon idea). Inspired by the style only, not her actual characters.
