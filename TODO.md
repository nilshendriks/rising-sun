# TODO (owner only — manual tasks, not for agents)

- [x] Regenerate the old weatherapi.com API key (done; no account delete option found)
- [x] Netlify deploy previews work for PRs
- [x] Modernisation merged into `main`
- [x] Temperature feature tested on phone; Netlify builds on Node 24
- [x] legacy-scan run: 0 findings
- [x] Place cards, units, 12h/24h, tests and polish merged
- [ ] Later: get an Apple Developer Program membership for the iOS app

## Product decisions

- The web version is a product of its own: **free**. The native iOS app is the paid version, with what the web can't do as well (widgets, notifications, themes, Apple's weather data). Free web keeps Open-Meteo's non-commercial free tier valid: no ads, no paid features on web.

## Decided (for the next spec)

(Empty.)

## Priority (web)

First a complete, working version in the current flat style:

1. ~~My Location~~ (done)
2. ~~Reorder locations and swipe-to-delete~~ (done)
3. About / credits page
4. Offline support (if wanted)
5. Sun per card (architecture)
6. Moon at night
7. Themes (faceted, then Kookizu tribute)

Owner's view: the sun/moon is a theme concern; discuss how when we get there.

## To discuss (before speccing features)

- About / credits page (from the ••• menu), in addition to the on-screen data credits.
- Accessibility round (mainly for the iOS app; the web already has: temperature is a real button with a spoken label, reduced motion respected, red text 7:1 in dark mode). For iOS: VoiceOver labels and order, Dynamic Type, Reduce Motion, contrast; test with Xcode's Accessibility Inspector and on a device with VoiceOver on.
- WeatherKit attribution (iOS app): Apple Weather mark + legal link required; App Review has rejected an About-page-only approach, so plan for it on the main screen.
- Offline support (service worker removed in foundations): only if wanted later.

- Localisation: Dutch (later). UI strings ("My Location", "feels like", menu items, …) and date/number formats. On web via the browser language; on iOS via the app's localisations.
- My Location place name: v1 shows "My Location". Later: reverse geocoding (coordinates → place name), e.g. OpenStreetMap's Nominatim through our own route (with credit and caching) or another free service; check terms first.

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
- Theme setting: a theme choice in the ••• menu once there's more than one theme (flat = current look; faceted; Kookizu tribute later).
- **Direction (Nov 30): the faceted theme becomes a low-poly bonsai, not a faceted sun.** The sun stays the flat theme's subject. Faceted sun + flame experiments were nice but not convincing.
  - Seasons make real sense on a tree: spring blossom (cherry) or fresh maple leaves, summer green, autumn maple red, winter bare branches with snow. Seasonal particles: petals, leaves, snow.
  - A small flat red sun behind the bonsai keeps "Rising Sun" literal: it rises and sets with the time of day, and the light on the facets follows it. Moon at night.
  - Style target: white floor with soft shadows (shadow length/direction follows the sun).
  - Open: which tree (cherry vs Japanese maple / momiji, or mixed per season); where the number goes (next to / above the tree); background colour changing with the time of day (later).
  - Themes change composition too, not only the illustration and number styling.
- Themes architecture: each theme provides its own sun (and moon) rendering **and** its own temperature-number styling; layout, data, flip, list and menu stay shared. The blend-mode trick (white number "cut out" of the red sun) belongs to the flat theme only; the faceted theme uses plain white text, maybe with a subtle shadow.
- Promo video (later, around the iOS launch): a short, cool video of the app. Useful as an App Store app preview (short, portrait, device-sized; check Apple's current specs then) and for social/website. Show the sun rising, the flip, the cards.
- Kookizu tribute theme (later): tribute to the designer "Kookizu", whose work the owner admired. Style cues: soft rounded 3D shapes, matte finish, pastel colours, cosy materials (knit, felt), sleepy kawaii faces. Sun idea: soft, round, squishy sun, maybe closed eyes at night (links to the moon idea). Inspired by the style only, not her actual characters.
