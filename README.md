# ATMOS — Weather & Outing Planner

See the weather, find the best time, and plan your next outing. ATMOS combines a live 16-day forecast with plain-language advice for the activity you have in mind. It keeps the dark navy and electric-blue look of earlier versions.

**[Open ATMOS](https://weather-day-planner.vercel.app)** · [Public source repository](https://github.com/Ameer-sys/weather-day-planner) · [What's new in v3](RELEASE.md)

![ATMOS Today page](assets/desktop-live.png)

[Tablet view](assets/tablet-live.png) · [Mobile view](assets/mobile-live.png) · [Verification](VERIFICATION.md) · [Deployment guide](DEPLOYMENT.md)

<sub>The screenshots come from the offline test fixture, so their weather values are made up.</sub>

## What you can do

**Check the weather**
- Search any city. Press <kbd>/</kbd> to search and use the arrow keys and Enter to choose. You can also tap **Use my location**.
- Star favourite places. Favourites and recent places appear as soon as you click the search box.
- **Today:** current conditions, feels-like, wind direction and gusts, humidity, UV index, air quality (US AQI), pressure, visibility, sunrise, sunset and hours of daylight.
- A scrollable **next-24-hours** strip with weather icons, temperature, chance of rain and wind.
- A **10-day list** with temperature-range bars. The **Forecast** page shows all 16 days, with charts for chance of rain, rain amount, temperature (with feels-like) and wind (with gusts). Night hours are shaded. You can step through the charts with the keyboard, and a full hourly table is available.

**Plan an outing**
- Pick an activity (hiking, cycling, running, beach day, golf, dog walk and more), a date and any hours of the day.
- ATMOS gives a clear verdict (**Good to go**, **Use caution** or **Postpone**) with a score out of 100, the main reason, the best three hours and practical precautions.
- **Best days:** your chosen hours are scored on every forecast day, and the best one is highlighted. Click a day or a suggested time window to use it.
- Each activity has its own rules. For example, cycling is stricter about wind, running and dog walks about heat, beach days need warmth, and hikes after dark get a caution.

**Keep track**
- Save up to 30 plans. ATMOS rechecks every saved place while the tab is open and records big changes in the chance of rain on the **Updates** page. Browser notifications are optional.
- **Share** a plan as a link. The link opens the same place, date, hours and activity.
- **Add to calendar** downloads an `.ics` event in the right time zone, with a reminder 12 hours before to check the weather.
- Past plans are kept separate and can be cleared in one click.

**Comfort**
- Choose °C or °F, km/h, mph or m/s, and mm or inches. US visitors start with US units.
- Install ATMOS as an app on a phone or computer. The last forecast appears instantly on the next visit and stays clearly labelled until it is refreshed.
- Weather animations can be turned off, and the device's reduced-motion setting is always respected.
- Keyboard shortcuts: <kbd>/</kbd> search · <kbd>1</kbd>–<kbd>6</kbd> pages · <kbd>R</kbd> refresh · <kbd>L</kbd> my location.

## Honest by design

- Missing or out-of-date weather never counts as good weather. ATMOS pauses its advice and asks you to refresh.
- Demo weather is only shown when you ask for it, and it is labelled everywhere.
- Scores help you compare options. They are not a safety guarantee. ATMOS does not include official warnings or trail closures, so check them before you leave.
- Optional AI explanations run only on a local machine with your own key (see [DEPLOYMENT.md](DEPLOYMENT.md)). Paid AI stays disabled on public deployments.

## Run locally

Requires **Node.js 22 or later**. No dependencies need to be installed.

```sh
git clone https://github.com/Ameer-sys/weather-day-planner.git
cd weather-day-planner
npm run dev
```

Open **http://localhost:3000**. Live weather needs internet access. Add `?demo=1` to the address for the labelled demo.

## Development checks

```sh
npm run check   # syntax
npm test        # 28 unit and API tests, offline
npm run build   # copies only the public allowlist to dist/
```

The browser checks use Playwright and run **offline by default** against a deterministic fake of Open-Meteo (`test/fixtures/fake-open-meteo.mjs`):

```sh
npm run test:browser   # 14 workflow groups: search, favourites, planning, sharing, calendar, units, offline, reset…
npm run test:layout    # six pages × six widths (390 to 3440 px): overflow, padding, chart scaling
```

Options: `PLAYWRIGHT_MODULES=<path to node_modules>` if Playwright is installed elsewhere. `ATMOS_BROWSER_CHANNEL` (default `msedge`) or `ATMOS_BROWSER_PATH` chooses the browser. `ATMOS_LIVE=1` uses the real weather service. `ATMOS_TEST_URL=https://…` tests a deployment. Screenshots are written to the ignored `artifacts/` folder.

## Project structure

| Path | Purpose |
| --- | --- |
| `index.html`, `styles.css` | Page shell, visual design and responsive layouts |
| `app.js` | Pages, search, plans, sharing, calendar export and settings |
| `weather.js` | Forecast normalization, time zones, activity rules, best windows and best days |
| `guidance.js` | Plain-language verdict, reason and precautions |
| `manifest.webmanifest`, `sw.js` | Installable app and offline fallback for the page |
| `server.mjs`, `backend.mjs` | Local server and shared API handler (forecast, air quality, search) |
| `api/` | Vercel serverless entry points |
| `scripts/` | Build and Playwright checks |
| `test/` | Offline unit/API tests and the fake weather fixture |

## Hosting

GitHub holds the source and Vercel hosts the app. GitHub Pages cannot run the API routes, so it is not used. See the [deployment guide](DEPLOYMENT.md).

## Weather and data notes

Forecasts are estimates and can change. Hourly precipitation includes rain, showers and snow water equivalent, and each value covers the hour that starts at the time shown. Times are converted from UTC with the location's own time zone, including daylight-saving changes. The animated artwork is decorative, not radar.

Saved plans, favourites and settings live in this browser only. Accounts, email alerts and official warning feeds are not implemented.

Weather, air quality and place search are powered by [Open-Meteo](https://open-meteo.com/). Review its [terms](https://open-meteo.com/en/terms) before any commercial use.
