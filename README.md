# NYC 311 Explorer

An interactive web map and dashboard for exploring NYC 311 quality-of-life service requests by ZIP code, borough, and month from January 2020 to the present. Built by **Minh Le** and **Matthew Wolf** as a Columbia University EDAV project for the [NYC Open Data Project Gallery](https://www.nyc.gov/opendata/get-started/gallery/).

## Features

- **Three map views:** Choropleth by Modified ZIP Code Tabulation Area (MODZCTA), spatial heatmap, and clustered point counts on a ~220 m grid (`0.002°`).
- **Six complaint categories:** Rodent / Pest, Noise - Residential, Heat & Hot Water, Illegal Parking, Blocked Driveway, and Sanitation / Dirty Conditions (plus combined total).
- **Timeline playback:** Monthly slider from January 2020 onward with 1-month and 12-month rolling windows, using a fixed timeline color scale so seasonal and year-over-year shifts are visible.
- **Counts & per-capita rates:** Toggle between raw complaint counts and rates per 10,000 residents (suppressing low-population areas such as parks and airports).
- **Interactive stats & search:** City, borough, and ZIP-level totals, year-over-year comparisons, monthly trend sparkline, top-ZIP rankings, ZIP search with fly-to, dark/light basemaps, and shareable URL state.

## Data Sources

1. **[311 Service Requests from 2020 to Present](https://data.cityofnewyork.us/d/erm2-nwe9)** (`erm2-nwe9`) — NYC Open Data / DoITT. Aggregated server-side via Socrata SoQL (`$group`) into static monthly and grid JSON files; individual request rows are not stored in the browser.
2. **[Modified Zip Code Tabulation Areas (MODZCTA)](https://data.cityofnewyork.us/d/pri4-ifjk)** (`pri4-ifjk`) — NYC Department of Health and Mental Hygiene (DOHMH). Provides the ZIP-level polygon boundaries and ACS 5-year population estimates (`pop_est`) used for per-capita rates.

### Caveats

- 311 reflects *reporting* behavior rather than true underlying incidence; neighborhoods differ in call propensity, and duplicate reports are not deduplicated.
- A small share of requests lacks a usable ZIP code or coordinates; these are included in city and borough totals but cannot be mapped.
- Complaint categories are custom groupings of 311 complaint types/descriptors (documented in `scripts/categories.py` and the in-app **About** modal).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, MapLibre GL JS, Lucide icons
- **Data Pipeline:** Python (`>= 3.14`), `uv`, Socrata Open Data API (SoQL)

## Local Development

```bash
npm install
npm run dev       # start Vite dev server
npm run build     # TypeScript check + production build -> dist/
npm run preview   # preview production build
```

### Refreshing Data Aggregates

Copy `.env.example` to `.env` and set `NYC_OPEN_DATA_APP_TOKEN` (recommended for parallel Socrata requests), then run:

```bash
python3 scripts/build_aggregates.py             # incremental refresh (last 2 grid months)
python3 scripts/build_aggregates.py --skip-grid # counts and metadata only
python3 scripts/build_aggregates.py --full      # full rebuild of all grid months
```
