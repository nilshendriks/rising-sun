# SPEC.md — units from the device

Branch: `feature/units`. Work through the steps in order. Each step
should leave the app building (`npm run build`), linting
(`npm run lint`) and working (`npm run dev`). Run `npm run format`
before committing. Commit after each step. Stop and ask if a step turns
out bigger than described.

## Goal

Temperature unit (C/F) and clock format (12h/24h) become app-wide
preferences with a sensible default from the device, instead of being
hard-coded per location (unit) or fixed (24h). No settings screen yet;
that's the next spec, and it will add stored overrides on top of these
defaults.

## Decisions

- One source: `usePreferences()` returns `{ unit, hourCycle }`. The
  rest of the app only asks this hook. The settings spec will later
  merge stored overrides into it, without changing its callers.
- Defaults come from the browser language region **and** the device
  time zone. No location permission, no prompts.
- Rule: the language region is trusted only if the device time zone
  fits it. Otherwise the language counts as "no region": Celsius and
  24h. Example: the owner uses `en-US` in `Europe/Amsterdam` and must
  get C + 24h.
- Fahrenheit regions: US, BS, BZ, KY, PW, LR, FM, MH. Everyone else
  gets Celsius.

---

## Step 1 — Device defaults (pure logic)

- Add `src/lib/preferences.ts` with:
  - `type Unit = "C" | "F"` and `type HourCycle = "h12" | "h23"`
  - `interface Preferences { unit: Unit; hourCycle: HourCycle }`
  - a **pure** function
    `devicePreferences(language: string, timeZone: string): Preferences`
    (pure so it can be tested with any input).
- Logic:
  - Region: `new Intl.Locale(language).maximize().region` (note that
    plain `"en"` maximizes to `US`).
  - Region fits the time zone when: US, BS, BZ, KY → zone starts with
    `America/` or is `Pacific/Honolulu`; PW, FM, MH → zone starts with
    `Pacific/`; LR → `Africa/Monrovia`. For all other regions, don't
    check (they don't change the unit; see the hour rule below).
  - If the region is a Fahrenheit region and fits the zone → `unit: "F"`
    and the locale's own hour cycle.
  - If the region is a Fahrenheit region but doesn't fit the zone →
    `unit: "C"`, `hourCycle: "h23"`.
  - Otherwise → `unit: "C"` and the locale's own hour cycle.
  - Locale's own hour cycle: `new Intl.DateTimeFormat(language,
    { hour: "numeric" }).resolvedOptions().hourCycle`, mapped
    `h11`/`h12` → `"h12"`, `h23`/`h24` → `"h23"`; fall back to `"h23"`.
- Check with a quick script (not committed), Node 24:

  | language | time zone          | unit | hourCycle |
  |----------|--------------------|------|-----------|
  | en-US    | Europe/Amsterdam   | C    | h23       |
  | en       | Europe/Amsterdam   | C    | h23       |
  | en-US    | America/New_York   | F    | h12       |
  | en-US    | Pacific/Honolulu   | F    | h12       |
  | en-GB    | Europe/London      | C    | h23       |
  | nl-NL    | Europe/Amsterdam   | C    | h23       |
  | ja-JP    | Asia/Tokyo         | C    | h23       |
  | en-AU    | Australia/Sydney   | C    | h12       |
  | en-IN    | Asia/Kolkata       | C    | h12       |

  If a row's hour cycle differs because of the Node/ICU version, report
  it rather than special-casing it.

## Step 2 — `usePreferences()` hook

- Add `src/lib/usePreferences.ts` (client only): reads
  `navigator.language` and
  `Intl.DateTimeFormat().resolvedOptions().timeZone`, returns
  `devicePreferences(...)`.
- On the server (prerender) it returns `null`; components that need it
  render nothing for that part until the client has it, so there's no
  hydration mismatch (the clock already works this way). Use
  `useSyncExternalStore` with a server snapshot of `null`, like the
  clock. Cache the result so it's computed once.
- Re-read on `languagechange` (window event) so a changed browser
  language applies without a reload. That's the only subscription
  needed.

## Step 3 — Use it everywhere

- `src/config/locations.ts`: remove `unit` from `Location` and from both
  entries.
- `LocationCard`: pick C or F values with `preferences.unit`.
- `DateTimeDisplay`: replace `use24HourFormat?: boolean` with a required
  `hourCycle: HourCycle` prop, used for `hourCycle` (and `hour:
  "2-digit"` for `h23`, `"numeric"` for `h12`, as now). Pass it from
  `LocationCard` for the clock and both sun times.
- The temperature and times only render once preferences are known
  (client); on the server they're absent, as the clock is now.
- Done when: no `unit` in the config, no `use24HourFormat` anywhere,
  and the owner's browser (`en-US`, `Europe/Amsterdam`) shows C and
  24h.

## Step 4 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm run build`, `npm run lint`, `npm run format` clean.
- In Chrome DevTools → Sensors (⋮ → More tools → Sensors), override
  **Location** to a preset or custom values with **time zone** and
  **locale**, and reload:
  - locale `en-US`, time zone `America/New_York` → °F and 12h
    (e.g. "Nov 30, 6:31 PM"; sun times "6:31 AM").
  - locale `en-US`, time zone `Europe/Amsterdam` → °C and 24h.
  - locale `ja-JP`, time zone `Asia/Tokyo` → °C and 24h.
- The flip still works in both units; the label alignment from the
  temperature spec still holds for 3-digit Fahrenheit (e.g. `104°`).
- Update AGENTS.md: preferences live in `src/lib/preferences.ts` /
  `usePreferences()`; `Location` has no `unit`.
