# TODO (owner only — manual tasks, not for agents)

- [x] Regenerate the old weatherapi.com API key (done; no account delete option found)
- [x] Netlify deploy previews work for PRs
- [x] Modernisation merged into `main`
- [x] Temperature feature tested on phone; Netlify builds on Node 24
- [x] legacy-scan run: 0 findings
- [ ] Decide and list the next features (after temperature display: add/remove place cards, ...)
- [ ] Later: get an Apple Developer Program membership for the iOS app

## Product decisions

- The web version is a product of its own: **free**. The native iOS app is the paid version, with what the web can't do as well (widgets, notifications, themes, Apple's weather data). Free web keeps Open-Meteo's non-commercial free tier valid: no ads, no paid features on web.

## Decided (for the next spec)

(Empty: the last batch is now SPEC.md, "locations list and unit setting".)

## To discuss (before speccing features)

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

- Weather refresh while the app stays open: the client cache only refreshes when a card/row mounts. Refresh when the app becomes visible again (`visibilitychange`) and every ~10 minutes while open, so a home-screen app left open doesn't show stale weather.

- Tests (own small round, after place cards, before moon/themes): add a test runner (e.g. Vitest or Node's built-in `node:test`) with unit tests for the pure logic that's easy to break unnoticed: `localTimeToIso` (DST cases from the foundations spec), `devicePreferences` (the language/time-zone table from the units spec), `formatTemperature`, the locations store rules (default list, no duplicates, never remove the last / "current"), and the geocoding/weather normalisation. Add `npm test` to AGENTS.md so agents run it with every change.

- Sun times just after midnight: for up to 10 minutes after local midnight, a location can still show the previous day's sunrise/sunset because of the 10-minute weather cache. Fix e.g. by making the cache expire at the location's next midnight, or by dropping sun times that aren't for today.

- Search ranking: "Sittard" also shows three small German villages. Keep them, but order better: bigger places first (population is in the geocoding result), and places in the user's own country first (country from the device time zone / language region).

### Design ideas

- Moon at night: show a moon instead of the sun when it's night at the location (sunset → sunrise, data already available). Open questions:
  - The sun is one shared SVG for all cards; day in one city and night in another can't share it. Per-card sun, or the shared sun changes while swiping? Affects the flip and the blend-mode effect.
  - Plain moon or real moon phase? Web: calculate the phase locally (Open-Meteo has no moon data as far as known). iOS: WeatherKit provides moon phase and moonrise/moonset.
  - Night look per card (dark card at night), separate from or replacing device dark mode? Owner's current view: light/dark follows the device setting, app-wide; leaning towards not changing that per card. Undecided, for later.
  - Colour: pale white/silver moon, same restraint as the red sun.
- 3D faceted theme: a flat-shaded, faceted polygon sun (low-poly look), in seasonal colours. Season follows the location's hemisphere (Tokyo and Sydney have opposite seasons). Owner has visual references; collect them (e.g. `docs/references/`) when this gets designed.
  - First sketch liked (fine-tune later): sun generated from a few rings of points, flat shading per facet from one light direction; no image files.
  - Seasons stay within the red family (no green sun): spring soft sakura pink-red, summer hot vermilion with orange light, autumn deep amber/maple red, winter cool crimson with frosty highlights. Ideas: lower light angle in winter, warmer/orange near sunrise and sunset.
  - Moon: silver-blue facets; the real phase is just the light direction; dark side faintly visible in deep blue.
- Themes architecture: each theme provides its own sun (and moon) rendering **and** its own temperature-number styling; layout, data, flip, list and menu stay shared. The blend-mode trick (white number "cut out" of the red sun) belongs to the flat theme only; the faceted theme uses plain white text, maybe with a subtle shadow.
- Promo video (later, around the iOS launch): a short, cool video of the app. Useful as an App Store app preview (short, portrait, device-sized; check Apple's current specs then) and for social/website. Show the sun rising, the flip, the cards.
- Kookizu tribute theme (later): tribute to the designer "Kookizu", whose work the owner admired. Style cues: soft rounded 3D shapes, matte finish, pastel colours, cosy materials (knit, felt), sleepy kawaii faces. Sun idea: soft, round, squishy sun, maybe closed eyes at night (links to the moon idea). Inspired by the style only, not her actual characters.
