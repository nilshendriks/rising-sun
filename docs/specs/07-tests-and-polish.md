# SPEC.md — tests, then small improvements

Branch: `feature/tests-and-polish` (create it from an up-to-date `main`
if it doesn't exist). Work through the steps in order. Each step should
leave the app building (`npm run build`), linting (`npm run lint`),
working (`npm run dev`) and, from step 1 on, testing (`npm test`). Run
`npm run format` before committing. Commit after each step.

## Working unattended

The owner is away during this run and can't answer quickly.

- **Small decisions** (naming, file layout, which of two equivalent
  approaches): pick the more cautious, simpler option, and write the
  choice in the commit message and in the final summary.
- **Stop and ask** only when a decision changes what the user sees or
  how the app behaves beyond this spec, or would add a dependency other
  than the ones named here.
- Don't push and don't open a PR.
- At the end: a short summary per step, the decisions you made, and
  what the owner should check himself.

---

## Part A — Tests

### Step 1 — Test runner

- Add **Vitest** as a dev dependency. `npm test` → `vitest run`.
- Test files next to the code: `*.test.ts`.
- Make the `@/` import alias work in tests (Vitest config, matching
  `tsconfig.json`). Node environment; no jsdom.
- One trivial test to prove the setup, e.g. for `formatTemperature`.
- Add `npm test` to the commands in AGENTS.md, and a working agreement:
  run `npm test` before committing; add or update tests when changing
  logic in `src/lib/`.

### Step 2 — Tests for the pure logic

Test behaviour, not implementation. No network, no browser APIs.

- `formatTemperature`: `9.5 → "10"`, `9.4 → "9"`, `-0.4 → "0"`,
  `-2.5 → "-3"`.
- `localTimeToIso` (`src/lib/time.ts`), the DST cases from
  `docs/specs/03-foundations.md` step 5: Amsterdam 2027-03-27 / -28 /
  10-31, New York 2027-11-07, Tokyo.
- `devicePreferences`: the full table from `docs/specs/04-units.md`
  step 1.
- Locations store rules: default list when nothing is stored; invalid
  stored data falls back safely; no duplicate ids on add; the last
  location can't be removed; a `"current"` location can't be removed.
  If these rules are tangled with `localStorage`, first extract them
  into small pure functions (same behaviour) and test those; keep the
  `localStorage` wrapper thin.
- Weather and geocoding normalisation: from a small hard-coded sample of
  the provider's JSON (fixture in the test file) to our `Weather` /
  `Place` shape, including dropping places without a time zone. If the
  normalisation is inline in the fetch function, extract it into a pure
  function first (same behaviour).
- Done when: `npm test` passes, and each listed case is covered.

---

## Part B — Small improvements

### Step 3 — Search ranking

"Sittard" also lists small German villages before or between the
results the user expects. Keep all results; improve the order:

1. Places in the **same time zone as the device** first (the device
   zone, e.g. `Europe/Amsterdam`, is a good stand-in for "my country",
   needs no permission, and works for the owner's `en-US`-in-Amsterdam
   setup).
2. Then by **population**, largest first (missing population counts as
   0).
3. Ties keep the provider's order.

- Do the sorting on the client (the device time zone is only known
  there), in a pure function with tests.
- Done when: "Sittard" on a device in `Europe/Amsterdam` lists Sittard,
  Limburg, Netherlands first.

### Step 4 — Sun times after local midnight

Just after a location's midnight, the cached weather can still carry the
previous day's sunrise/sunset for up to 10 minutes.

- Server: the weather fetch's revalidate time becomes the smaller of
  10 minutes and the seconds until the location's next local midnight
  (minimum a few seconds).
- Client (`useWeather` cache): treat a cached result as stale once the
  location's local date has changed since it was fetched.
- Guard: if the sunrise in a response isn't on the location's current
  local date, don't show the sun times from it (keep the previous ones
  or show `–`) until fresh data arrives.
- Tests for the "seconds until local midnight" and "is the same local
  date" helpers, including a DST switch day.

### Step 5 — Refresh while the app stays open

The client cache only refreshes when a card or row mounts, so a
home-screen app left open shows old weather.

- In `useWeather`: refetch when the page becomes visible again
  (`visibilitychange`) if the cached result is stale (older than 10
  minutes or from a previous local date), and every 10 minutes while
  the page is visible. No refetching while hidden.
- Keep showing the current data while refetching (no flash to loading).
- One shared timer per location, not one per component, so a card and a
  row for the same place don't double the requests.

### Step 6 — Verify

- Remove small dead code in touched files as per AGENTS.md.
- `npm test`, `npm run build`, `npm run lint`, `npm run format` clean.
- Search "sittard": the Dutch one first.
- The app looks and behaves the same otherwise.
- Update AGENTS.md (test command and agreement, new helpers).
