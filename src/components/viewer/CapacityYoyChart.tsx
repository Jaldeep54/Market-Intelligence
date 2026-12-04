"use client";

import { Bar, BarChart, CartesianGrid, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CAPACITY_SERIES, type CapacitySeriesKey, formatGW, fyLabel } from "@/lib/data/installedCapacity";
import type { InstalledCapacity } from "@/lib/types/database";
import { CapacityChartTooltip } from "@/components/viewer/CapacityChartTooltip";

export interface EnrichedCapacityRow {
  row: InstalledCapacity;
  yoyChange: Partial<Record<CapacitySeriesKey, number | null>>;
  yoyGrowth: Partial<Record<CapacitySeriesKey, number | null>>;
}

export function CapacityYoyChart({
  enrichedRows,
  selected,
}: {
  enrichedRows: EnrichedCapacityRow[];
  selected: Set<CapacitySeriesKey>;
}) {
  const series = CAPACITY_SERIES.filter((s) => selected.has(s.key));

  if (series.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">Select at least one series above.</p>;
  }

  const data = enrichedRows.map(({ row, yoyChange }) => {
    const entry: Record<string, string | number | null> = { fy: fyLabel(row) };
    for (const s of series) entry[s.key] = yoyChange[s.key] ?? null;
    return entry;
  });

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-foreground">Year-over-Year Change (GW)</h3>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="0" vertical={false} />
            <XAxis dataKey="fy" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
            <YAxis
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              label={{ value: "GW", angle: -90, position: "insideLeft", fill: "var(--muted)", fontSize: 11 }}
            />
            <ReferenceLine y={0} stroke="var(--border)" />
            <Tooltip content={<CapacityChartTooltip formatValue={(v) => `${v > 0 ? "+" : ""}${formatGW(v)} GW`} />} />
            <Legend
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => <span style={{ color: "var(--foreground)" }}>{value}</span>}
            />
            {series.map((s) => (
              <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={24} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
