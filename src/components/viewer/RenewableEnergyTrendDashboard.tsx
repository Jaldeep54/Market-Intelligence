"use client";

import { useMemo, useState } from "react";
import type { InstalledCapacity } from "@/lib/types/database";
import {
  CAPACITY_SERIES,
  DEFAULT_SERIES_KEYS,
  type CapacitySeriesKey,
  fyLabel,
  yoyChangeGW,
  yoyGrowthPercent,
} from "@/lib/data/installedCapacity";
import { CapacityControlsPanel } from "@/components/viewer/CapacityControlsPanel";
import { CapacitySummaryCards } from "@/components/viewer/CapacitySummaryCards";
import { CapacityTrendChart } from "@/components/viewer/CapacityTrendChart";
import { CapacityYoyChart, type EnrichedCapacityRow } from "@/components/viewer/CapacityYoyChart";
import { CapacityGrowthChart } from "@/components/viewer/CapacityGrowthChart";
import { CapacitySharePieSection } from "@/components/viewer/CapacitySharePieSection";

function downloadCSV(rows: InstalledCapacity[]) {
  const headers = ["Fiscal Year", "Estimate", "Total (GW)", "Thermal (GW)", "Large Hydro (GW)", "Nuclear (GW)", "Solar (GW)", "Wind (GW)", "Other RES (GW)"];
  const lines = rows.map((r) =>
    [r.fiscal_year, r.is_estimate ? "Yes" : "No", r.total_gw, r.thermal_gw, r.large_hydro_gw, r.nuclear_gw, r.solar_gw, r.wind_gw, r.other_res_gw].join(",")
  );
  const csv = [headers.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "installed-capacity.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function RenewableEnergyTrendDashboard({ rows }: { rows: InstalledCapacity[] }) {
  const fyOptions = useMemo(() => rows.map((r) => r.fiscal_year), [rows]);

  const [selected, setSelected] = useState<Set<CapacitySeriesKey>>(new Set(DEFAULT_SERIES_KEYS));
  const [fromFY, setFromFY] = useState(fyOptions[0] ?? "");
  const [toFY, setToFY] = useState(fyOptions[fyOptions.length - 1] ?? "");
  const [includeEstimates, setIncludeEstimates] = useState(true);

  function toggleSeries(key: CapacitySeriesKey) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  const enriched: EnrichedCapacityRow[] = useMemo(
    () =>
      rows.map((row, i) => {
        const yoyChange: Partial<Record<CapacitySeriesKey, number | null>> = {};
        const yoyGrowth: Partial<Record<CapacitySeriesKey, number | null>> = {};
        for (const s of CAPACITY_SERIES) {
          yoyChange[s.key] = yoyChangeGW(rows, i, s.key);
          yoyGrowth[s.key] = yoyGrowthPercent(rows, i, s.key);
        }
        return { row, yoyChange, yoyGrowth };
      }),
    [rows]
  );

  const fromIndex = Math.max(0, fyOptions.indexOf(fromFY));
  const toIndexRaw = fyOptions.indexOf(toFY);
  const toIndex = toIndexRaw === -1 ? fyOptions.length - 1 : toIndexRaw;
  const [lo, hi] = fromIndex <= toIndex ? [fromIndex, toIndex] : [toIndex, fromIndex];

  const filteredEnriched = enriched.filter((e, i) => i >= lo && i <= hi && (includeEstimates || !e.row.is_estimate));
  const filteredRows = filteredEnriched.map((e) => e.row);

  const nonEstimateRows = rows.filter((r) => !r.is_estimate);
  const latestNonEstimate = nonEstimateRows[nonEstimateRows.length - 1];
  const latestIndex = latestNonEstimate ? rows.findIndex((r) => r.id === latestNonEstimate.id) : -1;
  const previous = latestIndex > 0 ? rows[latestIndex - 1] : null;

  return (
    <div className="flex flex-col gap-6">
      {latestNonEstimate && <CapacitySummaryCards latest={latestNonEstimate} previous={previous} />}

      <CapacityControlsPanel
        selected={selected}
        onToggle={toggleSeries}
        onSelectAll={() => setSelected(new Set(CAPACITY_SERIES.map((s) => s.key)))}
        onClear={() => setSelected(new Set())}
        fyOptions={fyOptions}
        fromFY={fromFY}
        toFY={toFY}
        onFromChange={setFromFY}
        onToChange={setToFY}
        includeEstimates={includeEstimates}
        onIncludeEstimatesChange={setIncludeEstimates}
      />

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => downloadCSV(filteredRows)}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-background"
        >
          Download CSV
        </button>
      </div>

      <section className="rounded-xl border border-border bg-surface p-4">
        <CapacityTrendChart rows={filteredRows} selected={selected} />
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <CapacityYoyChart enrichedRows={filteredEnriched} selected={selected} />
      </section>

      <section className="rounded-xl border border-border bg-surface p-4">
        <CapacityGrowthChart enrichedRows={filteredEnriched} selected={selected} />
      </section>

      <CapacitySharePieSection rows={rows} />

      <p className="text-xs text-muted">
        FY labels marked &ldquo;(est.)&rdquo; (e.g. {rows.find((r) => r.is_estimate) ? fyLabel(rows.find((r) => r.is_estimate)!) : "2026-27 (est.)"}) are
        estimates or projections, not yet-final figures.
      </p>
    </div>
  );
}
