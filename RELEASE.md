# ATMOS 3.0 release

ATMOS 3.0 makes the dashboard easier for everyday users, adds the forecast detail people expect from a weather app, and turns the planner into a tool that tells you *when* to go. The navy and electric-blue identity and the animated weather artwork are unchanged.

## Fixed

- **The app opened on a past date.** Version 2 always started on a hard-coded plan (Oct 29, 2026), so after that day every new visitor saw "Unavailable", "No chart data" and "Try another day". ATMOS now opens on today. It remembers your last plan, moves past dates forward to today, and drops the seeded example plan.
- Ranking now puts status first, so a **Good** window or day always beats a **Caution** one with a similar score.
- The guidance wording ("best three hours on this day") no longer says "today" for other days.
- Search keyboard support, a combobox role for screen readers, a focusable hour strip and correct heading order. Axe reports no violations on any page, including colour contrast.

## New

- **Use my location**, favourite places, and recent places in the search box.
- **Today:** a conditions panel (wind direction and gusts, humidity, UV, air quality, sunrise, sunset and daylight, pressure, visibility), the next 24 hours with icons, a 10-day list with temperature bars, and a welcome card for first-time visitors.
- **Forecast:** temperature (with feels-like) and wind (with gusts) charts beside chance of rain and rain amount, night shading, a day summary and a richer hourly table.
- **Plan an outing:** any start and end hour, quick date chips, an hour-by-hour view of your plan, **best days** across the whole forecast, best three-hour windows you can apply with one click, share links and **Add to calendar (.ics)**.
- **Activity rules:** cycling (wind), running and dog walks (heat), beach days (warmth), golf (wind), and hikes after dark. Precautions now cover heat, UV, ice, darkness and headwinds.
- **Saved plans:** live status and score, Open, Calendar and Remove buttons, and a separate past-plans list with one-click clearing.
- **Settings:** units for temperature, wind and rain (US visitors start with US units), a plain explanation of how plans are rated, keyboard shortcuts and a two-step reset.
- **Installable app:** web manifest, icons and a network-first service worker. The last forecast shows instantly on the next visit and stays labelled until refreshed.
- Plain language throughout: "Command Centre", "Operations", "WX" and the placeholder avatar are gone. The optional AI button only appears where AI can actually run (locally).

## Under the hood

- `/api/forecast` also requests apparent temperature, UV, wind direction, day/night and pressure, plus optional air quality, which never blocks the forecast.
- `PUBLIC_FILES` in `backend.mjs` is the single allowlist for both the local server and the build.
- `Permissions-Policy` allows geolocation for this site only (`geolocation=(self)`).
- Browser checks now run offline against `test/fixtures/fake-open-meteo.mjs` by default, so they are deterministic and need no network.

## Verification (December 13, 2026)

- `npm run check` and `npm run build` (12 public assets) passed.
- `npm test`: 28 passed, 0 failed, including new tests for activity rules, darkness, best days, upcoming hours, status-first ranking, air quality and install files.
- `npm run test:browser`: 14 workflow groups passed with no page errors (headless Chrome, offline fixture).
- `npm run test:layout`: 36 page and width combinations passed (390 to 3440 px).
- Axe-core found 0 violations across all six pages.
- **Not verified here:** real Open-Meteo responses (this build machine cannot reach open-meteo.com), real devices, Safari/Firefox, actual geolocation prompts and OS notifications. Check these on the Vercel preview before promoting it to production.
