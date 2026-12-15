---
theme: default
title: NYC 311 Explorer
info: |
  Columbia University EDAV Project · NYC Open Data Project Gallery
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
Welcome! Today we're sharing NYC 311 Explorer, an interactive map of New York City's everyday quality-of-life complaints from 2020 through late 2026.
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
        <strong>Where</strong> do quality-of-life complaints cluster across NYC, and <strong>how do they change over time</strong>?
      </p>
    </div>
  </div>

  <div class="col-span-6 pl-6 border-l border-stone-200">
    <div class="kicker mb-3">Who Cares?</div>
    <div class="divide-y divide-stone-200">
      <div class="pb-3">
        <div class="font-semibold text-stone-900 text-sm">Residents &amp; Renters</div>
        <div class="text-stone-600 text-xs mt-0.5 leading-relaxed">Check neighborhood conditions (winter heat reliability, noise, pests) before moving or advocating.</div>
      </div>
      <div class="pt-3">
        <div class="font-semibold text-stone-900 text-sm">City Agencies &amp; Community Boards</div>
        <div class="text-stone-600 text-xs mt-0.5 leading-relaxed">Target inspections, sanitation routes, and enforcement where and when demand actually spikes.</div>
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

<div class="grid grid-cols-2 gap-6 mt-3 mb-4">
  <div class="pt-3 border-t-2 border-[#1E3A5F]">
    <div class="kicker mb-1">1 · Complaint Records (NYC Open Data)</div>
    <div class="text-sm font-semibold text-stone-900">311 Service Requests (Jan 2020 – Nov 2026)</div>
    <p class="text-xs text-stone-600 leading-relaxed mt-1 !mb-0">
      <strong>Shape:</strong> 23M+ raw rows (<strong>9.71M</strong> in 6 tracked categories) × <strong>5 fields used</strong> (date, type, descriptor, ZIP, borough) → <strong>85,426</strong> aggregated ZIP-month cells.
    </p>
  </div>

  <div class="pt-3 border-t-2 border-stone-400">
    <div class="kicker !text-stone-600 mb-1">2 · Geography &amp; Population (NYC DOHMH)</div>
    <div class="text-sm font-semibold text-stone-900">NYC ZIP Code Areas</div>
    <p class="text-xs text-stone-600 leading-relaxed mt-1 !mb-0">
      <strong>Shape:</strong> <strong>178 rows</strong> (177 inhabited ZIP areas + parks/airports) × <strong>6 attributes</strong>.
      <strong>Population:</strong> ACS 5-year resident estimate (<strong>8.44M</strong> total, median <strong>42.7K</strong>/area) used as the per-10k rate denominator.
    </p>
  </div>
</div>

<div class="p-4 rounded-lg bg-stone-100 border border-stone-200">
  <div class="text-[11px] uppercase tracking-wider text-stone-500 font-semibold mb-3 text-center">
    Zero-Backend Pipeline · Two Datasets Joined in the Browser
  </div>
  <div class="grid grid-cols-12 gap-2 items-center text-center">
    <div class="col-span-8 space-y-2">
      <div class="flex items-center gap-2">
        <div class="flex-1 p-2 rounded bg-white border border-stone-300">
          <div class="text-xs font-semibold text-stone-900">311 Open Data</div>
          <div class="text-[11px] text-stone-500">23M+ raw rows</div>
        </div>
        <div class="text-stone-400 font-mono text-sm">→</div>
        <div class="flex-1 p-2 rounded bg-white border border-stone-300">
          <div class="text-xs font-semibold text-stone-900">Server-Side Aggregation</div>
          <div class="text-[11px] text-stone-500">By category, month &amp; ZIP</div>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <div class="flex-1 p-2 rounded bg-white border border-stone-300">
          <div class="text-xs font-semibold text-stone-900">ZIP Boundaries + ACS Population</div>
          <div class="text-[11px] text-stone-500">178 ZIP polygons + resident estimate</div>
        </div>
      </div>
    </div>
    <div class="col-span-1 text-stone-400 font-mono text-lg">→</div>
    <div class="col-span-3 p-3.5 rounded bg-[#1E3A5F] text-white border border-[#1E3A5F] h-full flex flex-col justify-center">
      <div class="text-xs font-semibold">Interactive Map</div>
      <div class="text-[11px] text-sky-200 mt-1">Joined in browser for counts &amp; per-10k rates</div>
    </div>
  </div>
</div>

<!--
Our data comes from two official NYC Open Data datasets: 311 service requests (23M+ raw rows, 9.71M in our 6 tracked categories, distilled to 85,426 ZIP-month cells) and DOHMH's 178 ZIP-code polygons with ACS 5-year resident population estimates (8.44M total, median 42.7K per area) for per-capita rates.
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
      <div class="font-bold text-base text-stone-900 mb-2">Color Scale &amp; Quantile Binning</div>
      <p class="text-xs text-stone-600 leading-relaxed">
        A 5-class sequential yellow-to-red palette uses <strong>quantile breaks</strong> on non-zero values, computed <strong>once across all complete months</strong>.
      </p>
      <div class="flex items-center gap-1 mt-2.5" aria-label="5-class sequential palette">
        <span class="h-2.5 flex-1 rounded-sm bg-[#fef08a] border border-stone-300/70"></span>
        <span class="h-2.5 flex-1 rounded-sm bg-[#fcd34d] border border-stone-300/70"></span>
        <span class="h-2.5 flex-1 rounded-sm bg-[#fb923c] border border-stone-300/70"></span>
        <span class="h-2.5 flex-1 rounded-sm bg-[#f87171] border border-stone-300/70"></span>
        <span class="h-2.5 flex-1 rounded-sm bg-[#dc2626] border border-stone-300/70"></span>
      </div>
    </div>
    <div class="mt-4 pt-2.5 border-t border-stone-200 text-[11px] text-stone-500">
      Separate neutral fills for zero &amp; no-data, plus a legend histogram marking each quantile break.
    </div>
  </div>

  <div class="pt-3 border-t-2 border-stone-500 flex flex-col justify-between">
    <div>
      <div class="text-2xl font-light text-stone-400 font-mono mb-1">03</div>
      <div class="font-bold text-base text-stone-900 mb-2">ZIP Code Unit</div>
      <p class="text-xs text-stone-600 leading-relaxed">
        Maps complaints across <strong>178 ZIP-code polygons</strong>, matching ACS population data and familiar neighborhood lookup.
      </p>
    </div>
    <div class="mt-4 pt-2.5 border-t border-stone-200 text-[11px] text-stone-500">
      Paired with borough filters, ZIP search, and top-ZIP rankings.
    </div>
  </div>
</div>

<!--
Three design choices keep the map honest: per-10k population rates (with parks and airports suppressed), a 5-class sequential yellow-to-red color scale with quantile breaks computed once across all complete months, and 178 ZIP-code polygons as our choropleth unit to match ACS population data and neighborhood lookup.
-->

---
layout: default
---

# Key Takeaway: Rodent &amp; Pest Hotspots

<div class="grid grid-cols-12 gap-8 mt-5 items-stretch">
  <div class="col-span-5 pt-3 border-t-2 border-[#1E3A5F] flex flex-col justify-between">
    <div class="space-y-4">
      <div>
        <div class="kicker mb-1.5">Geography Over Time</div>
        <div class="font-bold text-lg text-stone-900 leading-snug mb-2">
          Persistently Concentrated in Downtown Brooklyn and the Bronx
        </div>
        <p class="text-sm text-stone-600 leading-relaxed !m-0">
          Over time, rodent and pest complaints stay concentrated in Downtown Brooklyn and the Bronx rather than dispersing evenly citywide.
        </p>
      </div>
    </div>
    <div class="mt-6 pt-2.5 border-t border-stone-200 text-xs text-stone-500">
      Consistent over time across both raw counts and per-capita rates.
    </div>
  </div>

  <div class="col-span-7 h-80 rounded-lg border-2 border-dashed border-stone-300 bg-stone-100 flex items-center justify-center text-sm text-stone-500">
    GIF placeholder: Rodent &amp; Pest map over time
  </div>
</div>

<!--
Our first key takeaway looks at geography over time: Rodent and Pest complaints stay persistently concentrated in Downtown Brooklyn and the Bronx across the timeline, rather than shifting or dispersing evenly across the city.
-->

---
layout: default
---

# Key Takeaway: Complaint Distributions

<div class="grid grid-cols-12 gap-8 mt-5 items-stretch">
  <div class="col-span-5 pt-3 border-t-2 border-amber-700 flex flex-col justify-between">
    <div class="space-y-4">
      <div>
        <div class="kicker !text-amber-800 mb-1.5">Distribution</div>
        <div class="font-bold text-lg text-stone-900 leading-snug mb-2">
          Symmetric vs. Right-Skewed Categories
        </div>
        <p class="text-sm text-stone-600 leading-relaxed !m-0">
          Across NYC ZIPs, some complaint types follow a roughly bell-shaped spread, while others have a long right tail driven by a handful of outlier ZIPs.
        </p>
      </div>
      <div class="divide-y divide-stone-200 pt-2 border-t border-stone-200 text-xs">
        <div class="pb-2 flex items-center justify-between">
          <span class="font-semibold text-stone-900">Sanitation</span>
          <span class="text-stone-600">Symmetric spread</span>
        </div>
        <div class="pt-2 flex items-center justify-between">
          <span class="font-semibold text-stone-900">Noise &amp; Illegal Parking</span>
          <span class="text-amber-800">Right-skewed tail</span>
        </div>
      </div>
    </div>
    <div class="mt-6 pt-2.5 border-t border-stone-200 text-xs text-stone-500">
      Our legend pairs quantile color breaks with a live ZIP histogram.
    </div>
  </div>

  <div class="col-span-7 h-80 rounded-lg border-2 border-dashed border-stone-300 bg-stone-100 flex items-center justify-center text-sm text-stone-500">
    GIF placeholder: Legend distribution across categories
  </div>
</div>

<!--
Our second key takeaway is about the ZIP-level distribution of each complaint type. As shown in the explorer's legend histogram, Sanitation is fairly symmetric across neighborhoods, whereas Residential Noise and Illegal Parking are heavily right-skewed with a few extreme outlier ZIPs.
-->

---
layout: default
---

<div class="flex flex-col justify-between h-full py-2">
  <div class="border-b border-stone-300 pb-2.5 flex items-center justify-between">
    <span class="kicker">NYC 311 Explorer</span>
    <span class="text-xs text-stone-500 font-mono">2020 – 2026</span>
  </div>
  <div class="grid grid-cols-12 gap-6 my-auto items-center">
    <div class="col-span-5">
      <h1 class="!text-5xl !font-extrabold !border-none !p-0 !mb-3 text-stone-900">
        Thank you.
      </h1>
      <p class="text-xl text-stone-600 font-normal !m-0">
        Questions?
      </p>
    </div>
    <div class="col-span-7 p-4 rounded-lg bg-stone-100 border border-stone-200">
      <div class="kicker mb-2">AI Disclosure &amp; Workflow</div>
      <div class="divide-y divide-stone-200 text-xs text-stone-700 leading-snug">
        <div class="pb-2">
          <span class="font-semibold text-stone-900">Ideation &amp; R Pilot:</span> We designed the question, analysis, and pilot visuals in <strong>R</strong>.
        </div>
        <div class="py-2">
          <span class="font-semibold text-stone-900">R-to-Web Port:</span> Used AI to translate the R prototype into a React + MapLibre web app.
        </div>
        <div class="py-2">
          <span class="font-semibold text-stone-900">Visual Iteration:</span> Fast iteration on map styling, legend histograms, and layout.
        </div>
        <div class="pt-2">
          <span class="font-semibold text-stone-900">Coding &amp; Slides:</span> Assisted with data-prep scripts and slide design (all results verified by us).
        </div>
      </div>
    </div>
  </div>
  <div class="flex items-center justify-between border-t border-stone-300 pt-3 text-sm text-stone-600">
    <div>
      <span class="font-semibold text-stone-900">Minh Le</span> &amp; <span class="font-semibold text-stone-900">Matthew Wolf</span>
    </div>
    <div class="text-xs text-stone-500">Columbia University EDAV</div>
  </div>
</div>

<!--
Thank you, and happy to take any questions! To note our workflow: we originated the ideation and pilot visualizations in R, and used AI to help port the R prototype into a web app, rapidly iterate on visualizations, and assist with coding and slide design.
-->
