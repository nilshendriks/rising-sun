# TODO (owner only — manual tasks, not for agents)

- [x] Regenerate the old weatherapi.com API key (done; no account delete option found)
- [ ] Check Netlify: branch deploys on for `modernise`, so it gets a preview
- [ ] Review the preview, then merge `modernise` into `main`
- [ ] Decide and list the next features (see "Next" in SPEC.md)
- [ ] Later: get an Apple Developer Program membership for the iOS app

## To discuss (before speccing features)

- Service worker: it never caches anything, and it never even registers (the `load` listener in `ServiceWorkerRegistration` is added after `load` has already fired). Build proper offline support, or remove it?
- Daylight saving time: sunrise/sunset get the location's *current* UTC offset (`utc_offset_seconds` in `openMeteo.ts`). On a DST switch day, times on the other side of the switch are off by an hour. Fine for the prototype; fix properly (e.g. derive the offset per time from the IANA timezone) later or in the iOS app.
- Data attribution as part of the design, not an afterthought:
  - Open-Meteo (now): link must be *next to* the data. Their licence (CC BY 4.0) also asks for a link to the licence; the current footer only links to open-meteo.com.
  - WeatherKit (iOS app): Apple Weather mark + legal link required. Placement rules are vague and App Review has rejected an About-page-only approach, so plan for it on the main screen.
- Node version: pick one (22 or 24 LTS) for local, `netlify.toml` and an `.nvmrc`, in the first feature PR. Netlify's dependency dropdown is stuck on 18 (only option shown) and its Agent Runner warns about it; builds are fine because `netlify.toml` overrides it. `.nvmrc` might clear the warning.
