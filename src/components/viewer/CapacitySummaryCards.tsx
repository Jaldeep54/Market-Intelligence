import type { InstalledCapacity } from "@/lib/types/database";
import { formatGW, formatPercent } from "@/lib/data/installedCapacity";

function ChangeBadge({ value }: { value: number | null }) {
  if (value === null) return <span className="text-xs text-muted">No prior year</span>;
  const positive = value > 0;
  const flat = value === 0;
  return (
    <span className={`text-xs font-medium ${flat ? "text-muted" : positive ? "text-accent" : "text-danger"}`}>
      {flat ? "No change" : `${positive ? "+" : ""}${formatGW(value)} GW YoY`}
    </span>
  );
}

function SummaryCard({ label, fyLabel, value, unit, change }: {
  label: string;
  fyLabel: string;
  value: string;
  unit: string;
  change?: number | null;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        {label} · {fyLabel}
      </p>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-xl font-semibold text-foreground">{value}</span>
        <span className="text-xs text-muted">{unit}</span>
      </div>
      {change !== undefined && (
        <div className="mt-1">
          <ChangeBadge value={change} />
        </div>
      )}
    </div>
  );
}

export function CapacitySummaryCards({
  latest,
  previous,
}: {
  latest: InstalledCapacity;
  previous: InstalledCapacity | null;
}) {
  const totalChange = previous ? latest.total_gw - previous.total_gw : null;
  const solarChange = previous ? latest.solar_gw - previous.solar_gw : null;
  const renewableShare =
    ((latest.solar_gw + latest.wind_gw + latest.large_hydro_gw + latest.other_res_gw) / latest.total_gw) * 100;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <SummaryCard
        label="Total Installed Capacity"
        fyLabel={latest.fiscal_year}
        value={formatGW(latest.total_gw)}
        unit="GW"
        change={totalChange}
      />
      <SummaryCard
        label="Solar"
        fyLabel={latest.fiscal_year}
        value={formatGW(latest.solar_gw)}
        unit="GW"
        change={solarChange}
      />
      <SummaryCard
        label="Solar + Wind + Large Hydro + Other RES"
        fyLabel={latest.fiscal_year}
        value={formatPercent(renewableShare)}
        unit="of total"
      />
    </div>
  );
}
