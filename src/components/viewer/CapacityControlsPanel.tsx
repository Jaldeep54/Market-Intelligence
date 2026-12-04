"use client";

import { CAPACITY_SERIES, type CapacitySeriesKey } from "@/lib/data/installedCapacity";

export function CapacityControlsPanel({
  selected,
  onToggle,
  onSelectAll,
  onClear,
  fyOptions,
  fromFY,
  toFY,
  onFromChange,
  onToChange,
  includeEstimates,
  onIncludeEstimatesChange,
}: {
  selected: Set<CapacitySeriesKey>;
  onToggle: (key: CapacitySeriesKey) => void;
  onSelectAll: () => void;
  onClear: () => void;
  fyOptions: string[];
  fromFY: string;
  toFY: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  includeEstimates: boolean;
  onIncludeEstimatesChange: (value: boolean) => void;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-muted">Series</span>
            <button type="button" onClick={onSelectAll} className="text-xs font-medium text-accent hover:underline">
              Select all
            </button>
            <span className="text-xs text-border">·</span>
            <button type="button" onClick={onClear} className="text-xs font-medium text-accent hover:underline">
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {CAPACITY_SERIES.map((s) => (
              <label key={s.key} className="flex items-center gap-1.5 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={selected.has(s.key)}
                  onChange={() => onToggle(s.key)}
                  className="h-4 w-4 rounded border-border"
                />
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                {s.label}
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="from-fy" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              From FY
            </label>
            <select
              id="from-fy"
              value={fromFY}
              onChange={(e) => onFromChange(e.target.value)}
              className="min-h-[40px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              {fyOptions.map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="to-fy" className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              To FY
            </label>
            <select
              id="to-fy"
              value={toFY}
              onChange={(e) => onToChange(e.target.value)}
              className="min-h-[40px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              {fyOptions.map((fy) => (
                <option key={fy} value={fy}>
                  {fy}
                </option>
              ))}
            </select>
          </div>
          <label className="flex min-h-[40px] items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={includeEstimates}
              onChange={(e) => onIncludeEstimatesChange(e.target.checked)}
              className="h-4 w-4 rounded border-border accent-accent"
            />
            Include estimates
          </label>
        </div>
      </div>
      {includeEstimates && (
        <p className="mt-3 text-xs text-muted">
          Dashed lines / lighter bars mark FY figures that are estimates or projections (&ldquo;est.&rdquo;), not
          yet-final numbers.
        </p>
      )}
    </section>
  );
}
