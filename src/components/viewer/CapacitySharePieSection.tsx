"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { InstalledCapacity } from "@/lib/types/database";
import { CAPACITY_SERIES, formatGW, formatPercent, fyLabel, shareOfTotal, unallocatedGW } from "@/lib/data/installedCapacity";

const SOURCE_SERIES = CAPACITY_SERIES.filter((s) => s.key !== "total_gw");
const UNALLOCATED_COLOR = "var(--muted)";

interface Slice {
  name: string;
  value: number;
  share: number;
  color: string;
}

function buildSlices(row: InstalledCapacity): Slice[] {
  const slices: Slice[] = SOURCE_SERIES.map((s) => ({
    name: s.label,
    value: row[s.key],
    share: shareOfTotal(row, s.key as Exclude<(typeof SOURCE_SERIES)[number]["key"], "total_gw">) ?? 0,
    color: s.color,
  }));
  const gap = unallocatedGW(row);
  if (gap > 0) {
    slices.push({ name: "Unallocated", value: gap, share: (gap / row.total_gw) * 100, color: UNALLOCATED_COLOR });
  }
  return slices;
}

function SharePieChart({ row }: { row: InstalledCapacity }) {
  const slices = buildSlices(row);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="h-64 w-full max-w-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="name"
              innerRadius={55}
              outerRadius={95}
              stroke="var(--surface)"
              strokeWidth={2}
              isAnimationActive={false}
              label={(props: { payload?: Slice }) =>
                props.payload && props.payload.share >= 5 ? `${props.payload.share.toFixed(0)}%` : ""
              }
              labelLine={false}
            >
              {slices.map((s) => (
                <Cell key={s.name} fill={s.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const s = payload[0].payload as Slice;
                return (
                  <div className="rounded-lg border border-border bg-surface p-2.5 text-xs shadow-lg">
                    <p className="font-medium text-foreground">{s.name}</p>
                    <p className="text-muted">
                      {formatGW(s.value)} GW · {formatPercent(s.share)}
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{fyLabel(row)}</p>
        <p className="text-lg font-semibold text-foreground">{formatGW(row.total_gw)} GW total</p>
      </div>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted">
        {slices.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function ComparisonTable({ rowA, rowB }: { rowA: InstalledCapacity; rowB: InstalledCapacity }) {
  const sourceRows = SOURCE_SERIES.map((s) => {
    const gwA = rowA[s.key];
    const gwB = rowB[s.key];
    const shareA = shareOfTotal(rowA, s.key as Exclude<(typeof SOURCE_SERIES)[number]["key"], "total_gw">) ?? 0;
    const shareB = shareOfTotal(rowB, s.key as Exclude<(typeof SOURCE_SERIES)[number]["key"], "total_gw">) ?? 0;
    return { name: s.label, gwA, gwB, changeGW: gwB - gwA, shareA, shareB, changePP: shareB - shareA };
  });
  const totalRow = {
    name: "Total",
    gwA: rowA.total_gw,
    gwB: rowB.total_gw,
    changeGW: rowB.total_gw - rowA.total_gw,
    shareA: 100,
    shareB: 100,
    changePP: 0,
  };

  function ChangeCell({ value, suffix }: { value: number; suffix: string }) {
    if (value === 0) return <span className="text-muted">0{suffix}</span>;
    const positive = value > 0;
    return (
      <span className={positive ? "text-accent" : "text-danger"}>
        {positive ? "+" : ""}
        {value.toFixed(2)}
        {suffix}
      </span>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <th className="px-3 py-2.5 font-medium">Source</th>
            <th className="px-3 py-2.5 font-medium">GW ({fyLabel(rowA)})</th>
            <th className="px-3 py-2.5 font-medium">GW ({fyLabel(rowB)})</th>
            <th className="px-3 py-2.5 font-medium">Change (GW)</th>
            <th className="px-3 py-2.5 font-medium">Share A (%)</th>
            <th className="px-3 py-2.5 font-medium">Share B (%)</th>
            <th className="px-3 py-2.5 font-medium">Change in Share (pp)</th>
          </tr>
        </thead>
        <tbody>
          {[...sourceRows, totalRow].map((r) => (
            <tr key={r.name} className={`border-b border-border last:border-b-0 ${r.name === "Total" ? "bg-surface/60 font-semibold" : ""}`}>
              <td className="px-3 py-2.5 text-foreground">{r.name}</td>
              <td className="px-3 py-2.5 text-muted">{formatGW(r.gwA)}</td>
              <td className="px-3 py-2.5 text-muted">{formatGW(r.gwB)}</td>
              <td className="px-3 py-2.5">
                <ChangeCell value={r.changeGW} suffix=" GW" />
              </td>
              <td className="px-3 py-2.5 text-muted">{r.shareA.toFixed(1)}%</td>
              <td className="px-3 py-2.5 text-muted">{r.shareB.toFixed(1)}%</td>
              <td className="px-3 py-2.5">
                <ChangeCell value={r.changePP} suffix=" pp" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CapacitySharePieSection({ rows }: { rows: InstalledCapacity[] }) {
  const nonEstimateRows = rows.filter((r) => !r.is_estimate);
  const latestNonEstimate = nonEstimateRows[nonEstimateRows.length - 1] ?? rows[rows.length - 1];
  const latestIndex = rows.findIndex((r) => r.id === latestNonEstimate?.id);
  const nextRow = rows[latestIndex + 1] ?? latestNonEstimate;

  const [compareMode, setCompareMode] = useState(false);
  const [singleFY, setSingleFY] = useState(latestNonEstimate?.fiscal_year ?? rows[0]?.fiscal_year ?? "");
  const [fyA, setFyA] = useState(latestNonEstimate?.fiscal_year ?? rows[0]?.fiscal_year ?? "");
  const [fyB, setFyB] = useState(nextRow?.fiscal_year ?? latestNonEstimate?.fiscal_year ?? "");

  if (rows.length === 0) return null;

  const singleRow = rows.find((r) => r.fiscal_year === singleFY) ?? latestNonEstimate;
  const rowA = rows.find((r) => r.fiscal_year === fyA) ?? latestNonEstimate;
  const rowB = rows.find((r) => r.fiscal_year === fyB) ?? latestNonEstimate;

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-foreground">Share of Total Installed Capacity</h2>
        <label className="flex items-center gap-1.5 text-xs text-muted">
          <input
            type="checkbox"
            checked={compareMode}
            onChange={(e) => setCompareMode(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-border accent-accent"
          />
          Compare two years
        </label>
      </div>

      {!compareMode ? (
        <div className="flex flex-col items-center gap-3">
          <div>
            <label htmlFor="single-fy" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              FY
            </label>
            <select
              id="single-fy"
              value={singleFY}
              onChange={(e) => setSingleFY(e.target.value)}
              className="min-h-[40px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              {rows.map((r) => (
                <option key={r.id} value={r.fiscal_year}>
                  {fyLabel(r)}
                </option>
              ))}
            </select>
          </div>
          {singleRow && <SharePieChart row={singleRow} />}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-center">
            <div className="flex flex-col items-center gap-3">
              <div>
                <label htmlFor="fy-a" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
                  Year A
                </label>
                <select
                  id="fy-a"
                  value={fyA}
                  onChange={(e) => setFyA(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
                >
                  {rows.map((r) => (
                    <option key={r.id} value={r.fiscal_year}>
                      {fyLabel(r)}
                    </option>
                  ))}
                </select>
              </div>
              {rowA && <SharePieChart row={rowA} />}
            </div>
            <div className="flex flex-col items-center gap-3">
              <div>
                <label htmlFor="fy-b" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
                  Year B
                </label>
                <select
                  id="fy-b"
                  value={fyB}
                  onChange={(e) => setFyB(e.target.value)}
                  className="min-h-[40px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
                >
                  {rows.map((r) => (
                    <option key={r.id} value={r.fiscal_year}>
                      {fyLabel(r)}
                    </option>
                  ))}
                </select>
              </div>
              {rowB && <SharePieChart row={rowB} />}
            </div>
          </div>
          {rowA && rowB && <ComparisonTable rowA={rowA} rowB={rowB} />}
        </div>
      )}
    </section>
  );
}
