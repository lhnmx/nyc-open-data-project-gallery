# NYC 311 Explorer

An interactive web map and dashboard for exploring NYC 311 quality-of-life service requests by ZIP code, borough, and month from January 2020 to November 2026. Built as a Columbia University EDAV project for the [NYC Open Data Project Gallery](https://www.nyc.gov/opendata/get-started/gallery/).

**Authors:** Minh Le & Matthew Wolf  
**Repository:** https://github.com/lhnmx/nyc-open-data-project-gallery

---

## Features

- **Map view:** Choropleth by Modified ZIP Code Tabulation Area (MODZCTA).
- **Six complaint categories:** Rodent / Pest, Noise - Residential, Heat & Hot Water, Illegal Parking, Blocked Driveway, and Sanitation / Dirty Conditions (plus combined total).
- **Timeline playback:** Monthly slider from January 2020 onward with 1-month and 12-month rolling windows, using a fixed timeline color scale so seasonal and year-over-year shifts are visible.
- **Counts & per-capita rates:** Toggle between raw complaint counts and rates per 10,000 residents (suppressing low-population areas such as parks and airports).
- **Interactive stats & search:** City, borough, and ZIP-level totals, year-over-year comparisons, monthly trend sparkline, top-ZIP rankings, ZIP search with fly-to, dark/light basemaps, and shareable URL state.

---

## 1. Code & Project Structure

All data-processing scripts, web-app visualization code, and presentation files live in the repository:

- **Data Pipeline (Python / Socrata SoQL)**
  - `scripts/socrata.py` — Socrata API client (`erm2-nwe9`) with pagination and retry handling.
  - `scripts/categories.py` — Maps the 6 tracked quality-of-life categories (`rodent-pest`, `noise-residential`, `heat-hot-water`, `illegal-parking`, `blocked-driveway`, `sanitation`) to raw 311 `complaint_type` and `descriptor` values via SoQL `$where` clauses.
  - `scripts/build_aggregates.py` — Queries the 311 API using server-side `$group` aggregations and generates the static JSON files in `public/data/` (`meta.json`, `zip_month_counts.json`, `zip_index.json`).
- **Interactive Explorer (React / TypeScript / MapLibre GL JS)**
  - `src/data.ts` & `src/stats.ts` — Computes raw counts, per-10,000 resident rates, fixed timeline quantile breaks, monthly series, and borough/ZIP summaries.
  - `src/components/Map.tsx` — Renders the MODZCTA choropleth map and the legend's ZIP-level distribution histogram.
  - `src/components/Timeline.tsx`, `src/components/StatsPanel.tsx`, `src/components/FilterSidebar.tsx` — Monthly timeline playback (1-month and 12-month windows), summary statistics, and category/borough/metric controls.
- **Presentation & Exploratory Pilot**
  - `slides/slides.md` — Slidev presentation deck.
  - `archive/brainstrom/brainstrom.qmd` — Initial R/Quarto exploratory analysis and pilot visuals.

---

## 2. Data Sources

1. **NYC 311 Service Requests from 2020 to Present (`erm2-nwe9`)** — NYC Open Data / DoITT  
   - **Link:** https://data.cityofnewyork.us/d/erm2-nwe9  
   - **Description:** Covers January 2020 – November 2026 (23M+ raw rows; 9.71M rows across our 6 tracked categories). Because the raw dataset is large, `scripts/build_aggregates.py` aggregates records server-side via Socrata SoQL (`$group`) into static monthly JSON files rather than storing raw rows in the repo or browser.
2. **Modified Zip Code Tabulation Areas (`pri4-ifjk`)** — NYC Department of Health and Mental Hygiene (DOHMH)  
   - **Link:** https://data.cityofnewyork.us/d/pri4-ifjk  
   - **Description:** Provides the 178 ZIP-code polygon boundaries (`public/data/nyc_zips.geojson`) and ACS 5-year resident population estimates (`pop_est`, 8.44M total) used as the denominator for per-capita rates.

---

## 3. Methodology & Caveats

### Data Cleaning & Processing

- **ZIP Normalization & Aggregation (`scripts/build_aggregates.py`):** Raw 311 records are filtered to the 6 categories in `scripts/categories.py` and grouped server-side by month (`date_trunc_ym(created_date)`) and 5-digit `incident_zip`. Each ZIP is mapped to a DOHMH MODZCTA using `zcta` and `label` lookups in `public/data/nyc_zips.geojson` (yielding 85,426 ZIP-month cells). Records missing a usable ZIP code are excluded from ZIP-level map cells but kept in citywide and borough totals (`public/data/meta.json`).
- **Per-Capita Rates & Suppression (`src/data.ts`, `src/stats.ts`):** When viewing rates per 10,000 residents, counts are divided by DOHMH `pop_est`. Non-residential or low-population areas such as parks and airports (e.g., `99999`) are suppressed so small denominators do not distort the color scale.
- **Fixed Quantile Color Scale & Partial Month Handling (`src/components/Map.tsx`):** The 5-class sequential yellow-to-red choropleth uses quantile breaks over non-zero values computed once across all complete months (excluding the partial latest month, `2026-11`), keeping colors comparable across time.

### Caveats

- 311 reflects *reporting* behavior rather than true underlying incidence; neighborhoods differ in call propensity, and duplicate reports are not deduplicated.
- A small share of requests lacks a usable ZIP code or coordinates; these are included in city and borough totals but cannot be mapped.
- Complaint categories are custom groupings of 311 complaint types/descriptors (documented in `scripts/categories.py` and the in-app **About** modal).

---

## 4. Tech Stack & Local Development

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, MapLibre GL JS, Lucide icons
- **Data Pipeline:** Python (`>= 3.14`), `uv`, Socrata Open Data API (SoQL)

```bash
npm install
npm run dev       # start Vite dev server
npm run build     # TypeScript check + production build -> dist/
npm run preview   # preview production build
```

### Refreshing Data Aggregates

Copy `.env.example` to `.env` and set `NYC_OPEN_DATA_APP_TOKEN` (recommended for parallel Socrata requests), then run:

```bash
python3 scripts/build_aggregates.py             # rebuild ZIP/borough counts and metadata
```
