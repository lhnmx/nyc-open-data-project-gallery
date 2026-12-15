---
theme: default
title: NYC 311 Explorer
info: |
  Columbia University EDAV Project — NYC Open Data Project Gallery
colorSchema: light
transition: fade
mdc: true
themeConfig:
  primary: '#1E3A5F'
---

<style>
.slidev-layout {
  background-color: #fafaf8;
  color: #111827;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
.slidev-layout h1 {
  color: #0f172a;
  font-weight: 700;
  letter-spacing: -0.025em;
  font-size: 1.85rem;
  line-height: 1.2;
  margin-bottom: 0.75rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}
.kicker {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #1e3a5f;
}
</style>

<div class="flex flex-col justify-between h-full py-6">
  <div class="flex items-center justify-between border-b border-stone-300 pb-3">
    <span class="kicker">Columbia University EDAV · NYC Open Data Project Gallery</span>
    <span class="text-xs text-stone-500 font-mono">2020 – 2026</span>
  </div>

  <div class="my-auto max-w-3xl">
    <h1 class="!text-5xl !font-extrabold !border-none !p-0 !mb-5 !leading-[1.1] text-stone-900">
      NYC 311 Explorer
    </h1>
    <p class="text-xl text-stone-600 leading-relaxed font-normal max-w-2xl">
      Mapping New York City’s everyday quality-of-life complaints across neighborhoods, seasons, and population density.
    </p>
  </div>

  <div class="flex items-center justify-between border-t border-stone-300 pt-4 text-sm text-stone-600">
    <div>
      <span class="font-semibold text-stone-900">Minh Le</span> &amp; <span class="font-semibold text-stone-900">Matthew Wolf</span>
    </div>
  </div>
</div>

<!--
Welcome! Today we're sharing NYC 311 Explorer — an interactive map of New York City's everyday quality-of-life complaints from 2020 through late 2026.
-->

---
layout: default
---

# What Is 311, Why It Matters & Our Question

<div class="grid grid-cols-12 gap-8 mt-5">
  <div class="col-span-6 flex flex-col justify-between space-y-5">
    <div>
      <div class="kicker mb-1.5">Context · What is NYC 311?</div>
      <p class="text-[15px] text-stone-700 leading-relaxed !m-0">
        New York City’s <strong>non-emergency helpline</strong> (phone, web, and mobile) where residents report everyday neighborhood issues:
        <em>no heat, loud neighbors, rats, illegal parking, blocked driveways, and dirty streets.</em>
      </p>
    </div>
    <div class="pl-4 border-l-4 border-amber-700 bg-amber-50/80 py-3 pr-4">
      <div class="kicker !text-amber-800 mb-1">The Question We Are Asking</div>
      <p class="text-[15px] text-stone-900 leading-relaxed !m-0 font-medium">
        Where and when do quality-of-life complaints cluster across NYC—and how does adjusting for population change which neighborhoods stand out?
      </p>
    </div>
  </div>

  <div class="col-span-6 pl-6 border-l border-stone-200">
    <div class="kicker mb-3">Who Cares?</div>
    <div class="divide-y divide-stone-200">
      <div class="pb-3">
        <div class="font-semibold text-stone-900 text-sm">Residents &amp; Renters</div>
        <div class="text-stone-600 text-xs mt-0.5 leading-relaxed">Check neighborhood conditions—winter heat reliability, noise, pests—before moving or advocating.</div>
      </div>
      <div class="py-3">
        <div class="font-semibold text-stone-900 text-sm">City Agencies &amp; Community Boards</div>
        <div class="text-stone-600 text-xs mt-0.5 leading-relaxed">Target inspections, sanitation routes, and enforcement where and when demand actually spikes.</div>
      </div>
      <div class="pt-3">
        <div class="font-semibold text-stone-900 text-sm">Urban Researchers &amp; Journalists</div>
        <div class="text-stone-600 text-xs mt-0.5 leading-relaxed">Track post-2020 neighborhood shifts and disparities across all five boroughs.</div>
      </div>
    </div>
  </div>
</div>

<!--
If you've never lived in NYC, 311 is the city's non-emergency hotline for everyday quality-of-life issues.
Our central question is: where and when do these problems cluster, and how does adjusting for population change the story?
-->

---
layout: default
---

# Where the Data Came From & How It Works

<div class="grid grid-cols-2 gap-6 mt-4 mb-5">
  <div class="pt-3 border-t-2 border-[#1E3A5F]">
    <div class="kicker mb-1">1 · Complaint Records</div>
    <div class="text-sm font-semibold text-stone-900">NYC Open Data — 311 Service Requests (<code>erm2-nwe9</code>)</div>
    <p class="text-xs text-stone-600 leading-relaxed mt-1 !mb-0">
      <strong>9,712,631</strong> tracked complaints across 6 quality-of-life categories, spanning <strong>Jan 2020 – Nov 2026</strong> (83 months).
    </p>
  </div>

  <div class="pt-3 border-t-2 border-stone-400">
    <div class="kicker !text-stone-600 mb-1">2 · Geography &amp; Population</div>
    <div class="text-sm font-semibold text-stone-900">NYC DOHMH — MODZCTA Boundaries (<code>pri4-ifjk</code>)</div>
    <p class="text-xs text-stone-600 leading-relaxed mt-1 !mb-0">
      Modified ZIP Code Tabulation Areas paired with Census ACS population estimates (<code>pop_est</code>) for per-capita rates.
    </p>
  </div>
</div>

<div class="p-4 rounded-lg bg-stone-100 border border-stone-200">
  <div class="text-[11px] uppercase tracking-wider text-stone-500 font-semibold mb-3 text-center">
    Zero-Backend Pipeline · 23M+ Raw Rows → Lightweight Static JSON
  </div>
  <div class="flex items-center justify-between gap-2 text-center">
    <div class="flex-1 p-2.5 rounded bg-white border border-stone-300">
      <div class="text-xs font-semibold text-stone-900">NYC Open Data</div>
      <div class="text-[11px] text-stone-500 mt-0.5">Socrata SoQL <code>$group</code></div>
    </div>
    <div class="text-stone-400 font-mono text-sm">→</div>
    <div class="flex-1 p-2.5 rounded bg-white border border-stone-300">
      <div class="text-xs font-semibold text-stone-900">Python Pipeline</div>
      <div class="text-[11px] text-stone-500 mt-0.5"><code>build_aggregates.py</code></div>
    </div>
    <div class="text-stone-400 font-mono text-sm">→</div>
    <div class="flex-1 p-2.5 rounded bg-white border border-stone-300">
      <div class="text-xs font-semibold text-stone-900">Static Monthly JSONs</div>
      <div class="text-[11px] text-stone-500 mt-0.5">ZIP &amp; borough totals</div>
    </div>
    <div class="text-stone-400 font-mono text-sm">→</div>
    <div class="flex-1 p-2.5 rounded bg-[#1E3A5F] text-white border border-[#1E3A5F]">
      <div class="text-xs font-semibold">React + MapLibre GL</div>
      <div class="text-[11px] text-sky-200 mt-0.5">Instant Browser Filtering</div>
    </div>
  </div>
</div>

<!--
Our data comes from two official NYC Open Data datasets: 311 service requests and DOHMH's MODZCTA ZIP-code polygons with Census population estimates.
Because the raw dataset exceeds 23 million rows, we pre-aggregate server-side with Socrata SoQL into lightweight static JSONs so the browser stays fast with zero backend.
-->

---
layout: default
---

# The Interactive Explorer: Design Choices

<p class="text-sm text-stone-600 mt-1 mb-6">
  Three deliberate choices keep comparisons across <strong>6 categories</strong> and <strong>83 months</strong> honest:
</p>

<div class="grid grid-cols-3 gap-6">
  <div class="pt-3 border-t-2 border-[#1E3A5F] flex flex-col justify-between">
    <div>
      <div class="text-2xl font-light text-stone-400 font-mono mb-1">01</div>
      <div class="font-bold text-base text-stone-900 mb-2">Counts vs. Per-10k Rates</div>
      <p class="text-xs text-stone-600 leading-relaxed">
        Raw counts highlight dense neighborhoods; toggling to <strong>rate per 10,000 residents</strong> reveals true per-capita burden.
      </p>
    </div>
    <div class="mt-4 pt-2.5 border-t border-stone-200 text-[11px] text-stone-500">
      Parks &amp; airports (<code>99999</code>) are suppressed to prevent low-population distortion.
    </div>
  </div>

  <div class="pt-3 border-t-2 border-amber-700 flex flex-col justify-between">
    <div>
      <div class="text-2xl font-light text-stone-400 font-mono mb-1">02</div>
      <div class="font-bold text-base text-stone-900 mb-2">Fixed Timeline Scale</div>
      <p class="text-xs text-stone-600 leading-relaxed">
        Color breaks are computed <strong>once across all 83 months</strong>, rather than re-scaling every month.
      </p>
    </div>
    <div class="mt-4 pt-2.5 border-t border-stone-200 text-[11px] text-stone-500">
      Includes <strong>1-month</strong> &amp; <strong>12-month rolling</strong> windows to separate seasons from long-term shifts.
    </div>
  </div>

  <div class="pt-3 border-t-2 border-stone-500 flex flex-col justify-between">
    <div>
      <div class="text-2xl font-light text-stone-400 font-mono mb-1">03</div>
      <div class="font-bold text-base text-stone-900 mb-2">Choropleth &amp; Drilldown</div>
      <p class="text-xs text-stone-600 leading-relaxed">
        <strong>MODZCTA choropleth</strong> paired with borough filtering, ZIP search fly-to, and top-ZIP rankings.
      </p>
    </div>
    <div class="mt-4 pt-2.5 border-t border-stone-200 text-[11px] text-stone-500">
      Includes YoY deltas, monthly sparklines, dark/light basemaps, and shareable URL state.
    </div>
  </div>
</div>

<!--
Three design choices keep the map honest: per-10k population rates (with parks and airports suppressed), a fixed color scale across the entire timeline so seasonal waves are visible, and an interactive MODZCTA choropleth with borough/ZIP drilldown, sparklines, and shareable URLs.
-->

---
layout: default
---

# Key Takeaways from 9.71M Complaints

<div class="grid grid-cols-12 gap-7 mt-4 items-start">
  <div class="col-span-7">
    <div class="kicker mb-3">Tracked Volume by Category (Jan 2020 – Nov 2026)</div>
    <div class="space-y-3 text-xs">
      <div>
        <div class="flex justify-between mb-1"><span class="text-stone-800 font-medium">Illegal Parking</span><span class="text-stone-600 font-mono">3,039,338 · 31.3%</span></div>
        <div class="w-full bg-stone-200 h-2.5"><div class="bg-[#1E3A5F] h-2.5" style="width: 100%"></div></div>
      </div>
      <div>
        <div class="flex justify-between mb-1"><span class="text-stone-800 font-medium">Noise - Residential</span><span class="text-stone-600 font-mono">2,622,405 · 27.0%</span></div>
        <div class="w-full bg-stone-200 h-2.5"><div class="bg-[#2B547E] h-2.5" style="width: 86%"></div></div>
      </div>
      <div>
        <div class="flex justify-between mb-1"><span class="text-stone-800 font-medium">Heat &amp; Hot Water</span><span class="text-stone-600 font-mono">1,706,410 · 17.6%</span></div>
        <div class="w-full bg-stone-200 h-2.5"><div class="bg-amber-700 h-2.5" style="width: 56%"></div></div>
      </div>
      <div>
        <div class="flex justify-between mb-1"><span class="text-stone-800 font-medium">Blocked Driveway</span><span class="text-stone-600 font-mono">1,108,530 · 11.4%</span></div>
        <div class="w-full bg-stone-200 h-2.5"><div class="bg-stone-500 h-2.5" style="width: 36%"></div></div>
      </div>
      <div>
        <div class="flex justify-between mb-1"><span class="text-stone-800 font-medium">Rodent / Pest</span><span class="text-stone-600 font-mono">631,476 · 6.5%</span></div>
        <div class="w-full bg-stone-200 h-2.5"><div class="bg-rose-700 h-2.5" style="width: 21%"></div></div>
      </div>
      <div>
        <div class="flex justify-between mb-1"><span class="text-stone-800 font-medium">Sanitation / Dirty Conditions</span><span class="text-stone-600 font-mono">604,472 · 6.2%</span></div>
        <div class="w-full bg-stone-200 h-2.5"><div class="bg-stone-400 h-2.5" style="width: 20%"></div></div>
      </div>
    </div>
  </div>

  <div class="col-span-5 pl-6 border-l border-stone-200 divide-y divide-stone-200">
    <div class="pb-3">
      <div class="text-2xl font-bold text-[#1E3A5F] font-mono">58.3%</div>
      <div class="text-xs font-semibold text-stone-900 mt-0.5">Top Two Categories Dominate</div>
      <p class="text-xs text-stone-600 !m-0 mt-0.5">Illegal Parking &amp; Residential Noise drive more than half of all tracked calls.</p>
    </div>
    <div class="py-3">
      <div class="text-2xl font-bold text-amber-700 font-mono">79.9K <span class="text-xs font-normal text-stone-500">/ mo</span></div>
      <div class="text-xs font-semibold text-stone-900 mt-0.5">Stark Seasonal Cycles</div>
      <p class="text-xs text-stone-600 !m-0 mt-0.5">Heat &amp; Hot Water peaks in winter (Jan 2026); Rodent/Pest peaks in summer (11.2K in Aug 2026).</p>
    </div>
    <div class="pt-3">
      <div class="text-2xl font-bold text-stone-800 font-mono">Per 10K</div>
      <div class="text-xs font-semibold text-stone-900 mt-0.5">Denominator Shifts the Map</div>
      <p class="text-xs text-stone-600 !m-0 mt-0.5">Population-adjusted rates surface high-burden neighborhoods hidden by raw volume.</p>
    </div>
  </div>
</div>

<!--
Here are the three main takeaways from 9.71 million complaints:
First, Illegal Parking and Residential Noise make up 58.3% of all tracked calls.
Second, seasonality is dramatic — Heat & Hot Water spikes to nearly 80,000 calls in a single winter month, while Rodent/Pest peaks in late summer.
Third, normalizing by population changes which neighborhoods stand out.
-->

---
layout: default
---

# Caveats &amp; Explore It Yourself

<div class="grid grid-cols-12 gap-8 mt-5">
  <div class="col-span-7">
    <div class="kicker !text-rose-800 mb-3">What the Data Does Not Say</div>
    <div class="divide-y divide-stone-200 text-sm">
      <div class="pb-3">
        <div class="font-semibold text-stone-900">Reporting ≠ Reality</div>
        <p class="text-xs text-stone-600 mt-1 !mb-0 leading-relaxed">
          311 measures <em>who calls</em>, not true underlying incidence. Neighborhoods differ in awareness, civic trust, and repeat callers, and duplicates are not deduplicated.
        </p>
      </div>
      <div class="py-3">
        <div class="font-semibold text-stone-900">Unmapped Requests</div>
        <p class="text-xs text-stone-600 mt-1 !mb-0 leading-relaxed">
          Complaints lacking a usable ZIP code or coordinates are included in city and borough totals, but cannot be drawn on the ZIP map.
        </p>
      </div>
      <div class="pt-3">
        <div class="font-semibold text-stone-900">Custom Category Groupings</div>
        <p class="text-xs text-stone-600 mt-1 !mb-0 leading-relaxed">
          Six curated groupings of 311 complaint types/descriptors—not all of 311.
        </p>
      </div>
    </div>
  </div>

  <div class="col-span-5 p-5 rounded-lg bg-stone-100 border border-stone-200 flex flex-col justify-between">
    <div>
      <div class="kicker mb-2">Try the Explorer</div>
      <p class="text-xs text-stone-700 leading-relaxed">
        Filter by category, borough, ZIP code, metric, and month—and share any view via URL parameters.
      </p>
    </div>
    <div class="pt-4 mt-4 border-t border-stone-300 text-xs text-stone-500">
      Built for the NYC Open Data Project Gallery
    </div>
  </div>
</div>

<!--
Finally, a crucial caveat: 311 reflects reporting behavior, not necessarily true underlying incidence. Some neighborhoods call more often, and a small share of requests lack usable ZIP codes.
-->

---
layout: default
---

<div class="flex flex-col justify-between h-full py-6">
  <div class="border-b border-stone-300 pb-3 flex items-center justify-between">
    <span class="kicker">NYC 311 Explorer</span>
    <span class="text-xs text-stone-500 font-mono">2020 – 2026</span>
  </div>

  <div class="my-auto">
    <h1 class="!text-5xl !font-extrabold !border-none !p-0 !mb-4 text-stone-900">
      Thank you.
    </h1>
    <p class="text-xl text-stone-600 font-normal">
      Questions?
    </p>
  </div>

  <div class="flex items-center justify-between border-t border-stone-300 pt-4 text-sm text-stone-600">
    <div>
      <span class="font-semibold text-stone-900">Minh Le</span> &amp; <span class="font-semibold text-stone-900">Matthew Wolf</span>
    </div>
    <div class="text-xs text-stone-500">Columbia University EDAV</div>
  </div>
</div>

<!--
Thank you — happy to take any questions!
-->
