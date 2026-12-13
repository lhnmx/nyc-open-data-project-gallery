import { useEffect, useMemo, useState } from 'react';
import {
  allTimelineValues,
  categorySlugs,
  computeZipStats,
  loadZipCounts,
  loadZipIndex,
  periodMonths,
  quantileBreaks,
} from './data';
import type { FilterState, Meta, ZipEntry, ZipMonthCounts, ZipStat } from './types';

export interface MapData {
  zipCounts: ZipMonthCounts | null;
  zipIndex: ZipEntry[];
  /** category slugs and months covered by the current selection */
  slugs: string[];
  months: string[];
  zipStats: Record<string, ZipStat>;
  breaks: number[];
  loading: boolean;
  error: string | null;
}

/** Derives everything the map needs from the current filters. */
export function useMapData(meta: Meta | null, filters: FilterState): MapData {
  const [zipCounts, setZipCounts] = useState<ZipMonthCounts | null>(null);
  const [zipIndex, setZipIndex] = useState<ZipEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([loadZipCounts(), loadZipIndex()])
      .then(([counts, index]) => {
        setZipCounts(counts);
        setZipIndex(index);
      })
      .catch((e) => setError(String(e)));
  }, []);

  const slugs = useMemo(() => (meta ? categorySlugs(meta, filters.category) : []), [meta, filters.category]);
  const months = useMemo(
    () => (meta && filters.month ? periodMonths(meta, filters.month, filters.period) : []),
    [meta, filters.month, filters.period]
  );

  const zipStats = useMemo(
    () => (zipCounts ? computeZipStats(zipCounts, zipIndex, slugs, months, filters.metric) : {}),
    [zipCounts, zipIndex, slugs, months, filters.metric]
  );

  // One scale for the whole timeline (not per month), so playback shows real change over time
  const breaks = useMemo(
    () =>
      meta && zipCounts
        ? quantileBreaks(allTimelineValues(meta, zipCounts, zipIndex, slugs, filters.period, filters.metric))
        : [],
    [meta, zipCounts, zipIndex, slugs, filters.period, filters.metric]
  );

  return {
    zipCounts,
    zipIndex,
    slugs,
    months,
    zipStats,
    breaks,
    loading: !zipCounts,
    error,
  };
}
