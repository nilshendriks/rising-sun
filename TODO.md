# TODO (owner only — manual tasks, not for agents)

- [x] Regenerate the old weatherapi.com API key (done; no account delete option found)
- [x] Netlify deploy previews work for PRs
- [x] Modernisation merged into `main`
- [ ] Temperature PR: test tap-to-flip and the flip animation on a real phone via the Netlify preview URL; check the deploy log says Node 24
- [ ] Decide and list the next features (after temperature display: add/remove place cards, ...)
- [ ] Later: get an Apple Developer Program membership for the iOS app

## To discuss (before speccing features)

- Service worker: it never caches anything, and it never even registers (the `load` listener in `ServiceWorkerRegistration` is added after `load` has already fired). Build proper offline support, or remove it?
- Daylight saving time: sunrise/sunset get the location's *current* UTC offset (`utc_offset_seconds` in `openMeteo.ts`). On a DST switch day, times on the other side of the switch are off by an hour. Fine for the prototype; fix properly (e.g. derive the offset per time from the IANA timezone) later or in the iOS app.
- Data attribution as part of the design, not an afterthought:
  - Open-Meteo (now): link must be *next to* the data. Their licence (CC BY 4.0) also asks for a link to the licence; the current footer only links to open-meteo.com.
  - WeatherKit (iOS app): Apple Weather mark + legal link required. Placement rules are vague and App Review has rejected an About-page-only approach, so plan for it on the main screen.
