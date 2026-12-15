import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import { Loader2, RotateCcw } from 'lucide-react';
import { Borough, Metric, ZipStat } from '../types';
import { dataUrl, escapeHtml, loadZipIndex } from '../data';

interface MapProps {
  mapStyle: 'dark' | 'light';
  sidebarOpen: boolean;
  selectedBorough: Borough;
  selectedZip?: string | null;
  resetKey?: number;
  metric: Metric;
  zipStats: Record<string, ZipStat>;
  breaks: number[];
  periodLabel: string;
  categoryLabel: string;
  loading?: boolean;
  onSelectBorough?: (borough: Borough) => void;
  onSelectZip?: (zip: string, boro?: string) => void;
  onResetView?: () => void;
}

const STYLES = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
};

const BOROUGH_BOUNDS: Record<string, [number, number, number]> = {
  Manhattan: [-73.9712, 40.7831, 11.5],
  Brooklyn: [-73.9442, 40.6782, 11],
  Queens: [-73.7949, 40.7282, 10.5],
  Bronx: [-73.8648, 40.8448, 11],
  'Staten Island': [-74.1502, 40.5795, 11],
  All: [-73.96, 40.73, 10.5],
};

/** MODZCTA placeholder for parks, airports and other non-residential land */
const NON_RESIDENTIAL_ZIP = '99999';

/** Sidebar width (Tailwind w-96) — keeps fly-to targets centered in the visible map area */
const SIDEBAR_PX = 384;

/** Sequential choropleth palette, lightest to darkest */
const CHORO_COLORS = ['#fef08a', '#fcd34d', '#fb923c', '#f87171', '#dc2626'];
const zeroColor = (isLight: boolean) => (isLight ? '#f1f5f9' : '#1e293b');
const noDataColor = (isLight: boolean) => (isLight ? '#cbd5e1' : '#64748b');

/** Colors used for `breaks.length + 1` classes (darkest end of the palette when there are fewer). */
const classColors = (breaks: number[]) => CHORO_COLORS.slice(CHORO_COLORS.length - (breaks.length + 1));

function choroplethColorExpr(breaks: number[], isLight: boolean): maplibregl.ExpressionSpecification {
  const colors = classColors(breaks);
  const stops: (number | string)[] = [0, zeroColor(isLight), 1e-9, colors[0]];
  breaks.forEach((b, i) => stops.push(b, colors[i + 1]));
  return [
    'step',
    ['coalesce', ['feature-state', 'value'], -1],
    noDataColor(isLight),
    ...stops,
  ] as unknown as maplibregl.ExpressionSpecification;
}

function choroplethOpacityExpr(borough: Borough, isLight: boolean): maplibregl.ExpressionSpecification {
  return [
    'case',
    ['boolean', ['feature-state', 'hover'], false],
    0.92,
    borough === 'All' ? true : ['==', ['get', 'borough'], borough],
    0.75,
    isLight ? 0.12 : 0.24,
  ] as unknown as maplibregl.ExpressionSpecification;
}

const formatValue = (v: number, metric: Metric) =>
  metric === 'count' ? Math.round(v).toLocaleString() : v.toLocaleString(undefined, { maximumFractionDigits: 1 });

export const Map: React.FC<MapProps> = (props) => {
  const {
    mapStyle,
    sidebarOpen,
    selectedBorough,
    selectedZip,
    resetKey,
    metric,
    zipStats,
    breaks,
    periodLabel,
    categoryLabel,
    loading,
    onResetView,
  } = props;

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const hoveredZipIdRef = useRef<number | string | null>(null);
  // Always-current props for event handlers and style reloads (avoids stale closures)
  const latest = useRef(props);
  latest.current = props;

  // ----------------------------------------------------------------------------------
  // Data -> map
  // ----------------------------------------------------------------------------------

  const closePopups = () => {
    const popups = document.getElementsByClassName('maplibregl-popup');
    while (popups[0]) popups[0].remove();
  };

  /** Keep fly-to targets centered in the part of the map not covered by the sidebar */
  const flyPadding = () => {
    const covered = latest.current.sidebarOpen && window.innerWidth >= 640 ? SIDEBAR_PX : 0;
    return { left: covered, top: 0, right: 0, bottom: 0 };
  };

  const applyZipState = (map: maplibregl.Map) => {
    if (!map.getSource('nyc-zips')) return;
    const { zipStats } = latest.current;
    for (const [zip, s] of Object.entries(zipStats)) {
      map.setFeatureState({ source: 'nyc-zips', id: zip }, { value: s.value, count: s.count });
    }
  };

  const applyChoroplethStyle = (map: maplibregl.Map) => {
    if (!map.getLayer('zip-choropleth')) return;
    const { breaks, mapStyle, selectedBorough } = latest.current;
    map.setPaintProperty('zip-choropleth', 'fill-color', choroplethColorExpr(breaks, mapStyle === 'light'));
    map.setPaintProperty('zip-choropleth', 'fill-opacity', choroplethOpacityExpr(selectedBorough, mapStyle === 'light'));
  };

  const addDataLayers = (map: maplibregl.Map) => {
    const { mapStyle: currentStyle, selectedBorough: currentBoro, selectedZip: activeZip } =
      latest.current;
    const isLight = currentStyle === 'light';

    // ----------------------------------------------------
    // 1. NYC ZIP Code areas (MODZCTA) — choropleth polygons
    // ----------------------------------------------------
    if (!map.getSource('nyc-zips')) {
      map.addSource('nyc-zips', {
        type: 'geojson',
        data: dataUrl('nyc_zips.geojson'),
        promoteId: 'modzcta',
        maxzoom: 24,
      });
    }

    if (!map.getLayer('zip-choropleth')) {
      map.addLayer({
        id: 'zip-choropleth',
        type: 'fill',
        source: 'nyc-zips',
        paint: {
          'fill-color': choroplethColorExpr(latest.current.breaks, isLight),
          'fill-opacity': choroplethOpacityExpr(currentBoro, isLight),
        },
      });
    }

    if (!map.getLayer('zip-borders')) {
      map.addLayer({
        id: 'zip-borders',
        type: 'line',
        source: 'nyc-zips',
        paint: {
          'line-color': isLight ? '#94a3b8' : '#475569',
          'line-width': 0.75,
          'line-opacity': 0.7,
        },
      });
    }

    if (!map.getLayer('zip-selected-border')) {
      map.addLayer({
        id: 'zip-selected-border',
        type: 'line',
        source: 'nyc-zips',
        filter: ['==', ['get', 'modzcta'], activeZip || ''],
        layout: {
          'line-cap': 'round',
          'line-join': 'round',
        },
        paint: {
          'line-color': '#2563eb',
          'line-width': 3.5,
          'line-opacity': 1,
        },
      });
    }

    if (!map.getLayer('zip-labels')) {
      map.addLayer({
        id: 'zip-labels',
        type: 'symbol',
        source: 'nyc-zips',
        minzoom: 11,
        filter: ['!=', ['get', 'modzcta'], NON_RESIDENTIAL_ZIP],
        layout: {
          'text-field': '{modzcta}',
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 11,
          'text-allow-overlap': false,
        },
        paint: {
          'text-color': isLight ? '#0f172a' : '#f8fafc',
          'text-halo-color': isLight ? '#ffffff' : '#0f172a',
          'text-halo-width': 1.5,
        },
      });
    }

    // ----------------------------------------------------
    // 2. Borough Boundaries
    // ----------------------------------------------------
    if (!map.getSource('nyc-boroughs')) {
      map.addSource('nyc-boroughs', {
        type: 'geojson',
        data: dataUrl('nyc_boroughs.geojson'),
        generateId: true,
        maxzoom: 24,
        buffer: 512,
        tolerance: 0,
      });
    }

    if (!map.getLayer('borough-base-borders')) {
      map.addLayer({
        id: 'borough-base-borders',
        type: 'line',
        source: 'nyc-boroughs',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isLight ? '#94a3b8' : '#475569',
          'line-width': 1.2,
          'line-dasharray': [3, 2],
          'line-opacity': 0.7,
        },
      });
    }

    // ----------------------------------------------------
    // 3. Borough Highlight Border (ON TOP)
    // ----------------------------------------------------
    if (!map.getLayer('borough-highlight-border')) {
      map.addLayer({
        id: 'borough-highlight-border',
        type: 'line',
        source: 'nyc-boroughs',
        filter: ['==', ['get', 'BoroName'], currentBoro === 'All' ? '' : currentBoro],
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': isLight ? '#1d4ed8' : '#22d3ee',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 2.5, 12, 3.5, 15, 5, 18, 6.5],
          'line-opacity': 0.95,
        },
      });
    }

    // Re-apply data-driven state (setStyle wipes feature state and sources)
    applyZipState(map);
  };

  // Event handlers are bound to layer ids, so they survive setStyle() and are registered once.
  const registerHandlers = (map: maplibregl.Map) => {
    const popup = new maplibregl.Popup({ closeButton: true, closeOnClick: true, offset: 12 });

    map.on('mousemove', 'zip-choropleth', (e) => {
      const feat = e.features?.[0];
      if (!feat) return;
      if (hoveredZipIdRef.current !== null) {
        map.setFeatureState({ source: 'nyc-zips', id: hoveredZipIdRef.current }, { hover: false });
      }
      if (feat.id !== undefined) {
        hoveredZipIdRef.current = feat.id;
        map.setFeatureState({ source: 'nyc-zips', id: feat.id }, { hover: true });
      }
      map.getCanvas().style.cursor = 'pointer';
    });

    map.on('mouseleave', 'zip-choropleth', () => {
      if (hoveredZipIdRef.current !== null) {
        map.setFeatureState({ source: 'nyc-zips', id: hoveredZipIdRef.current }, { hover: false });
      }
      hoveredZipIdRef.current = null;
      map.getCanvas().style.cursor = '';
    });

    map.on('click', 'zip-choropleth', (e) => {
      const p = e.features?.[0]?.properties as { modzcta?: string; label?: string; borough?: string } | undefined;
      if (!p?.modzcta) return;
      if (p.modzcta === NON_RESIDENTIAL_ZIP) {
        popup
          .setLngLat(e.lngLat)
          .setHTML(
            '<div style="font-size: 12px; color: #0f172a; padding: 4px;"><strong>Non-residential area</strong>' +
              '<div style="color: #64748b; font-size: 11px;">Parks, airports and other land with no ZIP population</div></div>'
          )
          .addTo(map);
        return;
      }
      const { zipStats, periodLabel, categoryLabel, onSelectZip } = latest.current;
      const s = zipStats[p.modzcta];
      onSelectZip?.(p.modzcta, p.borough);

      const rate = s && s.pop > 0 ? ((s.count / s.pop) * 10_000).toFixed(1) : 'N/A';
      const html = `
        <div style="font-family: inherit; font-size: 12px; color: #0f172a; padding: 4px; min-width: 170px;">
          <div style="font-weight: 700; color: #1d4ed8; font-size: 13px; margin-bottom: 2px;">ZIP ${escapeHtml(p.modzcta)}</div>
          <div style="font-size: 11px; color: #64748b; margin-bottom: 2px;">${escapeHtml(p.borough)} (${escapeHtml(p.label)})</div>
          <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">${escapeHtml(categoryLabel)} · ${escapeHtml(periodLabel)}</div>
          <div style="display: flex; justify-content: space-between; border-top: 1px solid #e2e8f0; padding-top: 4px; margin-bottom: 2px;">
            <span>Complaints:</span>
            <strong style="color: #dc2626;">${s ? s.count.toLocaleString() : 'N/A'}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
            <span style="color: #64748b;">Population:</span>
            <span>${s && s.pop ? s.pop.toLocaleString() : 'N/A'}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: #64748b;">Per 10k residents:</span>
            <strong>${rate}</strong>
          </div>
        </div>
      `;
      popup.setLngLat(e.lngLat).setHTML(html).addTo(map);
    });
  };

  // ----------------------------------------------------------------------------------
  // Effects
  // ----------------------------------------------------------------------------------

  // Mount Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: STYLES[mapStyle],
      center: [-73.96, 40.73],
      zoom: 10.5,
      pitch: 15,
      attributionControl: false,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: '311 data: <a href="https://data.cityofnewyork.us/d/erm2-nwe9" target="_blank">NYC Open Data</a>',
      }),
      'bottom-right'
    );

    registerHandlers(map);
    map.on('load', () => addDataLayers(map));
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update basemap style and re-add our layers on top
  const isFirstStyle = useRef(true);
  useEffect(() => {
    if (isFirstStyle.current) {
      isFirstStyle.current = false;
      return;
    }
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setStyle(STYLES[mapStyle]);
    map.once('style.load', () => addDataLayers(map));
  }, [mapStyle]);

  // Popups describe a specific category/period/metric; close them when that changes
  useEffect(() => {
    closePopups();
  }, [periodLabel, categoryLabel, metric]);

  // Push ZIP numbers + color scale to the choropleth
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    applyZipState(map);
    applyChoroplethStyle(map);
  }, [zipStats, breaks, selectedBorough]);

  // Selected ZIP: highlight + fly to
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (map.getLayer('zip-selected-border')) {
      map.setFilter('zip-selected-border', ['==', ['get', 'modzcta'], selectedZip || '']);
    }

    if (selectedZip) {
      loadZipIndex()
        .then((items) => {
          const match = items.find((i) => i.zip === selectedZip);
          if (match?.center) {
            map.flyTo({ center: match.center, zoom: 13.5, essential: true, duration: 1200, padding: flyPadding() });
          }
        })
        .catch(() => {});
    }
  }, [selectedZip]);

  // Borough highlight + fly to
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (map.getLayer('borough-highlight-border')) {
      map.setFilter('borough-highlight-border', ['==', ['get', 'BoroName'], selectedBorough === 'All' ? '' : selectedBorough]);
    }

    // Only fly to borough if no specific ZIP is selected
    if (!selectedZip) {
      const target = BOROUGH_BOUNDS[selectedBorough] || BOROUGH_BOUNDS['All'];
      map.flyTo({
        padding: flyPadding(),
        center: [target[0], target[1]],
        zoom: target[2],
        pitch: 15,
        bearing: 0,
        essential: true,
        duration: 1200,
      });
    }
    // mapStyle is deliberately not a dependency: a theme switch must not move the camera
    // (borough-fill opacity is re-applied by addDataLayers on style.load)
  }, [selectedBorough, selectedZip]);

  const resetMapCamera = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    closePopups();

    map.flyTo({
      padding: flyPadding(),
      center: [-73.96, 40.73],
      zoom: 10.5,
      pitch: 15,
      bearing: 0,
      essential: true,
      duration: 1200,
    });
  };

  // Trigger camera reset whenever resetKey increments
  useEffect(() => {
    if (resetKey !== undefined && resetKey > 0) {
      resetMapCamera();
    }
  }, [resetKey]);

  const handleMapResetClick = () => {
    resetMapCamera();
    onResetView?.();
  };

  // Resize on sidebar collapse
  useEffect(() => {
    const timer = setTimeout(() => {
      mapInstanceRef.current?.resize();
    }, 300);
    return () => clearTimeout(timer);
  }, [sidebarOpen]);

  const isLight = mapStyle === 'light';
  const panelClass = isLight ? 'bg-white/95 border-slate-200 text-slate-800' : 'bg-slate-900/90 border-slate-700 text-slate-200';

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full" />

      {loading && (
        <div
          className={`absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full border shadow-md backdrop-blur-md text-xs font-semibold ${panelClass}`}
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Loading data…
        </div>
      )}

      {onResetView && (
        <button
          onClick={handleMapResetClick}
          className={`absolute top-2.5 right-14 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-lg border shadow-md backdrop-blur-md text-xs font-semibold transition ${
            isLight
              ? 'bg-white/95 hover:bg-slate-50 text-slate-700 border-slate-200 hover:text-blue-600'
              : 'bg-slate-900/90 hover:bg-slate-800 text-slate-200 border-slate-700 hover:text-cyan-400'
          }`}
          title="Reset map camera and filters to city overview"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset View</span>
        </button>
      )}

      <Legend
        metric={metric}
        breaks={breaks}
        zipStats={zipStats}
        isLight={isLight}
        periodLabel={periodLabel}
        categoryLabel={categoryLabel}
        className={`absolute top-20 right-4 z-20 backdrop-blur-md rounded-xl p-5 shadow-xl border text-xs select-none transition w-[720px] max-w-[calc(100vw-2rem)] ${panelClass}`}
      />
    </div>
  );
};

// ------------------------------------------------------------------------------------
// Legend
// ------------------------------------------------------------------------------------

interface LegendProps {
  metric: Metric;
  breaks: number[];
  zipStats: Record<string, ZipStat>;
  isLight: boolean;
  periodLabel: string;
  categoryLabel: string;
  className: string;
}

const Legend: React.FC<LegendProps> = ({
  metric,
  breaks,
  zipStats,
  isLight,
  periodLabel,
  categoryLabel,
  className,
}) => {
  const title = metric === 'count' ? 'Complaints by ZIP' : 'Complaints per 10k residents';

  const colors = classColors(breaks);
  const classes = colors.map((color, i) => {
    const lo = i === 0 ? null : breaks[i - 1];
    const hi = i < breaks.length ? breaks[i] : null;
    const label =
      lo === null && hi !== null
        ? `< ${formatValue(hi, metric)}`
        : hi === null && lo !== null
        ? `${formatValue(lo, metric)}+`
        : lo !== null && hi !== null
        ? `${formatValue(lo, metric)}–${formatValue(hi, metric)}`
        : 'Any';
    return { color, label };
  });

  return (
    <div className={className}>
      <div className="font-bold text-[11px] uppercase tracking-wider text-slate-500">{title}</div>
      <div className="text-[10px] text-slate-400 mb-2 leading-tight">
        {categoryLabel} · {periodLabel}
      </div>

      <div className="space-y-1">
        <LegendRow color={zeroColor(isLight)} label="0" />
        {classes.map((c) => (
          <LegendRow key={c.label} color={c.color} label={c.label} />
        ))}
        <LegendRow
          color={noDataColor(isLight)}
          label={metric === 'rate' ? 'Non-residential / too few residents' : 'Non-residential area'}
        />
      </div>

      <DistributionHistogram
        zipStats={zipStats}
        breaks={breaks}
        metric={metric}
        categoryLabel={categoryLabel}
        isLight={isLight}
      />
    </div>
  );
};

const LegendRow: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <div className="flex items-center gap-2">
    <span className="w-5 h-3 rounded-sm border border-black/10" style={{ background: color }} />
    <span className="text-[11px]">{label}</span>
  </div>
);

function colorForValue(value: number, breaks: number[], isLight: boolean): string {
  if (value <= 0) return zeroColor(isLight);
  const colors = classColors(breaks);
  for (let i = 0; i < breaks.length; i++) {
    if (value < breaks[i]) return colors[i];
  }
  return colors[colors.length - 1];
}

const HIST_BINS = 24;
const HIST_W = 680;
const HIST_AXIS_W = 64;
const HIST_TOP = 16;
const HIST_PLOT_BOTTOM = 280;
const HIST_SVG_H = 345;
const HIST_PLOT_W = HIST_W - HIST_AXIS_W;
const HIST_PLOT_H = HIST_PLOT_BOTTOM - HIST_TOP;

const DistributionHistogram: React.FC<{
  zipStats: Record<string, ZipStat>;
  breaks: number[];
  metric: Metric;
  categoryLabel: string;
  isLight: boolean;
}> = ({ zipStats, breaks, metric, categoryLabel, isLight }) => {
  const [hoveredBin, setHoveredBin] = useState<number | null>(null);

  const hist = useMemo(() => {
    const values = Object.values(zipStats)
      .map((s) => s.value)
      .filter((v): v is number => v !== null)
      .sort((a, b) => a - b);

    if (values.length === 0) return null;
    const maxVal = values[values.length - 1];
    if (maxVal <= 0) return null;

    const lastBreak = breaks.length > 0 ? breaks[breaks.length - 1] : maxVal;
    const p95 = values[Math.min(values.length - 1, Math.floor(0.95 * values.length))];
    // Cap extreme right tails so the lower quantile classes stay legible; extra values go into the last bin.
    const cap = Math.max(lastBreak * 2.4, p95 * 1.15);
    const hasOverflow = maxVal > cap;
    const xMax = hasOverflow ? cap : maxVal;
    const binWidth = xMax / HIST_BINS;

    const bins = Array.from({ length: HIST_BINS }, (_, i) => {
      const lo = i * binWidth;
      const hi = (i + 1) * binWidth;
      const mid = (lo + hi) / 2;
      return {
        lo,
        hi,
        color: colorForValue(mid, breaks, isLight),
        count: 0,
        isOverflow: hasOverflow && i === HIST_BINS - 1,
      };
    });

    for (const v of values) {
      const idx = Math.min(HIST_BINS - 1, Math.max(0, Math.floor(v / binWidth)));
      bins[idx].count += 1;
    }

    const maxCount = Math.max(1, ...bins.map((b) => b.count));
    return { bins, maxCount, xMax, hasOverflow, total: values.length };
  }, [zipStats, breaks, isLight]);

  if (!hist) return null;

  const { bins, maxCount, xMax, hasOverflow, total } = hist;
  const active = hoveredBin !== null ? bins[hoveredBin] : null;
  const barStep = HIST_PLOT_W / HIST_BINS;
  const barW = barStep - 3;
  const yTicks = maxCount >= 2 ? [0, Math.round(maxCount / 2), maxCount] : [0, maxCount];
  const xTicks = [0, 0.25, 0.5, 0.75, 1];
  const axisColor = isLight ? '#cbd5e1' : '#475569';
  const tickTextColor = isLight ? '#64748b' : '#94a3b8';
  const isAll = categoryLabel === 'All tracked complaint types';
  const xAxisLabel = isAll
    ? metric === 'rate'
      ? 'Complaints per 10k residents'
      : 'Complaints'
    : metric === 'rate'
    ? `${categoryLabel} per 10k residents`
    : `${categoryLabel} complaints`;

  return (
    <div
      className={`mt-4 pt-3.5 border-t ${
        isLight ? 'border-slate-200/90' : 'border-slate-700/70'
      }`}
    >
      <div className="flex items-center justify-between text-base mb-3 tabular-nums">
        <span className={isLight ? 'text-slate-600 font-semibold' : 'text-slate-200 font-semibold'}>
          {active
            ? active.isOverflow
              ? `${formatValue(active.lo, metric)}+`
              : `${formatValue(active.lo, metric)}–${formatValue(active.hi, metric)}`
            : 'ZIP distribution'}
        </span>
        <span className="text-slate-400 text-sm">
          {active
            ? `${active.count} ${active.count === 1 ? 'ZIP' : 'ZIPs'}`
            : `┆ quantile breaks · ${total} ZIPs`}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${HIST_W} ${HIST_SVG_H}`}
        className="w-full h-[345px] overflow-visible block"
        onMouseLeave={() => setHoveredBin(null)}
      >
        {/* Y-axis label */}
        <text
          x={14}
          y={HIST_TOP + HIST_PLOT_H / 2}
          textAnchor="middle"
          fontSize={13}
          fontWeight={600}
          fill={tickTextColor}
          transform={`rotate(-90, 14, ${HIST_TOP + HIST_PLOT_H / 2})`}
        >
          ZIPs
        </text>

        {/* Y-axis ticks & horizontal gridlines */}
        {yTicks.map((tick) => {
          const y = HIST_PLOT_BOTTOM - (tick / maxCount) * HIST_PLOT_H;
          return (
            <g key={tick}>
              {tick > 0 && (
                <line
                  x1={HIST_AXIS_W}
                  y1={y}
                  x2={HIST_W}
                  y2={y}
                  stroke={axisColor}
                  strokeWidth={1}
                  strokeDasharray="4 4"
                  strokeOpacity={0.6}
                />
              )}
              <line
                x1={HIST_AXIS_W - 5}
                y1={y}
                x2={HIST_AXIS_W}
                y2={y}
                stroke={axisColor}
                strokeWidth={1.5}
              />
              <text
                x={HIST_AXIS_W - 9}
                y={y + 4.5}
                textAnchor="end"
                fontSize={13}
                fill={tickTextColor}
                className="tabular-nums"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Vertical axis */}
        <line
          x1={HIST_AXIS_W}
          y1={HIST_TOP}
          x2={HIST_AXIS_W}
          y2={HIST_PLOT_BOTTOM}
          stroke={axisColor}
          strokeWidth={1.5}
        />

        {bins.map((b, i) => {
          const h = b.count > 0 ? Math.max(3, (b.count / maxCount) * HIST_PLOT_H) : 0;
          const x = HIST_AXIS_W + i * barStep;
          const isHovered = hoveredBin === i;
          return (
            <g
              key={i}
              onMouseEnter={() => setHoveredBin(i)}
              className="cursor-crosshair"
            >
              <rect x={x} y={HIST_TOP} width={barStep} height={HIST_PLOT_H} fill="transparent" />
              {h > 0 && (
                <rect
                  x={x}
                  y={HIST_PLOT_BOTTOM - h}
                  width={barW}
                  height={h}
                  rx={2}
                  fill={b.color}
                  opacity={hoveredBin === null || isHovered ? 1 : 0.45}
                  stroke={isHovered ? (isLight ? '#0f172a' : '#f8fafc') : 'none'}
                  strokeWidth={isHovered ? 1.5 : 0}
                />
              )}
            </g>
          );
        })}

        {/* X-axis line */}
        <line
          x1={HIST_AXIS_W}
          y1={HIST_PLOT_BOTTOM}
          x2={HIST_W}
          y2={HIST_PLOT_BOTTOM}
          stroke={axisColor}
          strokeWidth={1.5}
        />

        {/* X-axis ticks & labels */}
        {xTicks.map((frac) => {
          const x = HIST_AXIS_W + frac * HIST_PLOT_W;
          const val = frac * xMax;
          const label =
            frac === 0
              ? '0'
              : frac === 1 && hasOverflow
              ? `${formatValue(val, metric)}+`
              : formatValue(val, metric);
          return (
            <g key={frac}>
              <line
                x1={x}
                y1={HIST_PLOT_BOTTOM}
                x2={x}
                y2={HIST_PLOT_BOTTOM + 5}
                stroke={axisColor}
                strokeWidth={1.5}
              />
              <text
                x={x}
                y={HIST_PLOT_BOTTOM + 22}
                textAnchor={frac === 0 ? 'start' : frac === 1 ? 'end' : 'middle'}
                fontSize={13}
                fill={tickTextColor}
                className="tabular-nums"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* X-axis label */}
        <text
          x={HIST_AXIS_W + HIST_PLOT_W / 2}
          y={HIST_SVG_H - 4}
          textAnchor="middle"
          fontSize={13}
          fontWeight={600}
          fill={tickTextColor}
        >
          {xAxisLabel}
        </text>

        {breaks.map((b) => {
          if (b <= 0 || b >= xMax) return null;
          const x = HIST_AXIS_W + (b / xMax) * HIST_PLOT_W;
          return (
            <line
              key={b}
              x1={x}
              y1={HIST_TOP}
              x2={x}
              y2={HIST_PLOT_BOTTOM}
              stroke={isLight ? '#334155' : '#e2e8f0'}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              strokeOpacity={0.65}
              pointerEvents="none"
            />
          );
        })}
      </svg>
    </div>
  );
};
