"use client";

import { useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { InstalledCapacity } from "@/lib/types/database";
import { CAPACITY_SERIES, type CapacitySeriesKey, formatGW, fyLabel } from "@/lib/data/installedCapacity";
import { CapacityChartTooltip } from "@/components/viewer/CapacityChartTooltip";

export function CapacityTrendChart({
  rows,
  selected,
}: {
  rows: InstalledCapacity[];
  selected: Set<CapacitySeriesKey>;
}) {
  const [dualAxis, setDualAxis] = useState(false);
  const series = CAPACITY_SERIES.filter((s) => selected.has(s.key));
  const totalSelected = selected.has("total_gw");

  if (series.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">Select at least one series above.</p>;
  }

  const data = rows.map((row, i) => {
    const entry: Record<string, string | number | null> = { fy: fyLabel(row) };
    for (const s of series) {
      const value = row[s.key];
      entry[`${s.key}_actual`] = row.is_estimate ? null : value;
      const isBoundary = !row.is_estimate && rows[i + 1]?.is_estimate;
      entry[`${s.key}_estimate`] = row.is_estimate || isBoundary ? value : null;
    }
    return entry;
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-foreground">Installed Capacity Trend</h3>
        {totalSelected && series.length > 1 && (
          <label className="flex items-center gap-1.5 text-xs text-muted">
            <input
              type="checkbox"
              checked={dualAxis}
              onChange={(e) => setDualAxis(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-border accent-accent"
            />
            Show Total on separate axis
          </label>
        )}
      </div>

      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="0" vertical={false} />
            <XAxis dataKey="fy" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
            <YAxis
              yAxisId="left"
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              label={{ value: "GW", angle: -90, position: "insideLeft", fill: "var(--muted)", fontSize: 11 }}
            />
            {dualAxis && totalSelected && (
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fill: "var(--foreground)", fontSize: 11 }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                label={{ value: "GW (Total)", angle: 90, position: "insideRight", fill: "var(--foreground)", fontSize: 11 }}
              />
            )}
            <Tooltip content={<CapacityChartTooltip formatValue={(v) => `${formatGW(v)} GW`} />} />
            <Legend
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => <span style={{ color: "var(--foreground)" }}>{value}</span>}
            />
            {series.map((s) => {
              const onRightAxis = dualAxis && s.key === "total_gw";
              return (
                <Line
                  key={`${s.key}_actual`}
                  yAxisId={onRightAxis ? "right" : "left"}
                  type="monotone"
                  dataKey={`${s.key}_actual`}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              );
            })}
            {series.map((s) => {
              const onRightAxis = dualAxis && s.key === "total_gw";
              return (
                <Line
                  key={`${s.key}_estimate`}
                  yAxisId={onRightAxis ? "right" : "left"}
                  type="monotone"
                  dataKey={`${s.key}_estimate`}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  dot={{ r: 3 }}
                  connectNulls={false}
                  legendType="none"
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
