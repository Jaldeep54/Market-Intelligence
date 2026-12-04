"use client";

// Shared tooltip content for every Renewable Energy Trend chart: one
// readout listing every visible series at the hovered FY, value leading
// (bold) with the series name secondary, keyed by a short line/dot of the
// series color rather than a filled box (dataviz skill: "values lead,
// labels follow" / "line keys, not boxes").
export function CapacityChartTooltip({
  active,
  label,
  payload,
  formatValue,
}: {
  active?: boolean;
  label?: string;
  payload?: { value?: number | string | null; color?: string; name?: string; dataKey?: string }[];
  formatValue: (value: number) => string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  // Each series renders as two Line/Bar entries (solid "actual" + dashed
  // "estimate" halves sharing one color) -- de-dupe by series name and
  // prefer whichever entry actually has a value at this FY.
  const byName = new Map<string, { color?: string; value: number }>();
  for (const entry of payload) {
    if (entry.value === null || entry.value === undefined || entry.name === undefined) continue;
    const numeric = typeof entry.value === "number" ? entry.value : Number(entry.value);
    if (Number.isNaN(numeric)) continue;
    if (!byName.has(entry.name)) byName.set(entry.name, { color: entry.color, value: numeric });
  }

  if (byName.size === 0) return null;

  return (
    <div className="rounded-lg border border-border bg-surface p-3 text-xs shadow-lg">
      <p className="mb-1.5 font-medium text-foreground">{label}</p>
      <div className="flex flex-col gap-1">
        {Array.from(byName.entries()).map(([name, { color, value }]) => (
          <div key={name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="h-0.5 w-3 shrink-0 rounded-full" style={{ backgroundColor: color }} />
              {name}
            </span>
            <span className="font-medium text-foreground">{formatValue(value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
