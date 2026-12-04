"use client";

import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CAPACITY_SERIES, type CapacitySeriesKey, formatPercent, fyLabel } from "@/lib/data/installedCapacity";
import { CapacityChartTooltip } from "@/components/viewer/CapacityChartTooltip";
import type { EnrichedCapacityRow } from "@/components/viewer/CapacityYoyChart";

export function CapacityGrowthChart({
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

  const data = enrichedRows.map(({ row, yoyGrowth }) => {
    const entry: Record<string, string | number | null> = { fy: fyLabel(row) };
    for (const s of series) entry[s.key] = yoyGrowth[s.key] ?? null;
    return entry;
  });

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-foreground">Year-over-Year Growth (%)</h3>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="0" vertical={false} />
            <XAxis dataKey="fy" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={{ stroke: "var(--border)" }} tickLine={false} />
            <YAxis
              tick={{ fill: "var(--muted)", fontSize: 11 }}
              axisLine={{ stroke: "var(--border)" }}
              tickLine={false}
              label={{ value: "%", angle: -90, position: "insideLeft", fill: "var(--muted)", fontSize: 11 }}
            />
            <ReferenceLine y={0} stroke="var(--border)" label={{ value: "0%", position: "insideBottomLeft", fill: "var(--muted)", fontSize: 10 }} />
            <Tooltip content={<CapacityChartTooltip formatValue={(v) => formatPercent(v, { signed: true })} />} />
            <Legend
              wrapperStyle={{ fontSize: 12 }}
              formatter={(value) => <span style={{ color: "var(--foreground)" }}>{value}</span>}
            />
            {series.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={2}
                dot={{ r: 3 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
