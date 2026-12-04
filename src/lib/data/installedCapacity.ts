import type { SupabaseClient } from "@supabase/supabase-js";
import type { InstalledCapacity } from "@/lib/types/database";

export async function getInstalledCapacities(supabase: SupabaseClient): Promise<InstalledCapacity[]> {
  const { data, error } = await supabase
    .from("installed_capacity")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as InstalledCapacity[];
}

export async function getInstalledCapacityById(supabase: SupabaseClient, id: string): Promise<InstalledCapacity | null> {
  const { data, error } = await supabase.from("installed_capacity").select("*").eq("id", id).single();
  if (error) return null;
  return data as InstalledCapacity;
}

// The six individually-tracked generation sources. total_gw is tracked
// separately (see CAPACITY_SERIES) since it is not always their sum -- see
// unallocatedGW below.
export type CapacitySourceKey =
  | "thermal_gw"
  | "large_hydro_gw"
  | "nuclear_gw"
  | "solar_gw"
  | "wind_gw"
  | "other_res_gw";

export const CAPACITY_SOURCE_KEYS: CapacitySourceKey[] = [
  "thermal_gw",
  "large_hydro_gw",
  "nuclear_gw",
  "solar_gw",
  "wind_gw",
  "other_res_gw",
];

export type CapacitySeriesKey = "total_gw" | CapacitySourceKey;

export interface CapacitySeriesDef {
  key: CapacitySeriesKey;
  label: string;
  color: string;
}

// Fixed order -- never reorder or re-cycle a color onto a different series.
// This exact sequence (Total excluded, it's neutral not a hue) was validated
// with the dataviz skill's palette validator on the *adjacent* pairlist
// (every chart below renders series in this same order, so "adjacent in the
// array" matches "adjacent on screen" for both lines and grouped bars):
// all checks pass in both light and dark mode. Solar gets the warm/prominent
// orange per spec; Total gets the neutral --foreground ink, not a hue slot,
// so it never competes with the six source colors for CVD-safety budget.
export const CAPACITY_SERIES: CapacitySeriesDef[] = [
  { key: "total_gw", label: "Total", color: "var(--foreground)" },
  { key: "thermal_gw", label: "Thermal", color: "var(--chart-1)" },
  { key: "solar_gw", label: "Solar", color: "var(--chart-2)" },
  { key: "large_hydro_gw", label: "Large Hydro", color: "var(--chart-3)" },
  { key: "other_res_gw", label: "Other RES", color: "var(--chart-4)" },
  { key: "nuclear_gw", label: "Nuclear", color: "var(--chart-5)" },
  { key: "wind_gw", label: "Wind", color: "var(--chart-6)" },
];

export const DEFAULT_SERIES_KEYS: CapacitySeriesKey[] = ["total_gw", "solar_gw", "wind_gw"];

export function fyLabel(row: Pick<InstalledCapacity, "fiscal_year" | "is_estimate">): string {
  return row.is_estimate ? `${row.fiscal_year} (est.)` : row.fiscal_year;
}

export function formatGW(value: number | null): string {
  if (value === null || Number.isNaN(value)) return "—";
  return value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPercent(value: number | null, options?: { signed?: boolean }): string {
  if (value === null || Number.isNaN(value)) return "—";
  const sign = options?.signed && value > 0 ? "+" : "";
  return `${sign}${value.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

// This year's value minus the previous row's -- null for the first row (no
// previous year to compare against).
export function yoyChangeGW(rows: InstalledCapacity[], index: number, key: CapacitySeriesKey): number | null {
  if (index <= 0) return null;
  return rows[index][key] - rows[index - 1][key];
}

// Percent growth vs the previous row -- null with no previous row, or when
// the previous value is 0 (division by zero).
export function yoyGrowthPercent(rows: InstalledCapacity[], index: number, key: CapacitySeriesKey): number | null {
  if (index <= 0) return null;
  const previous = rows[index - 1][key];
  if (previous === 0) return null;
  const change = rows[index][key] - previous;
  return (change / previous) * 100;
}

// This source's share of that year's total_gw, as a percentage.
export function shareOfTotal(row: InstalledCapacity, key: CapacitySourceKey): number | null {
  if (row.total_gw === 0) return null;
  return (row[key] / row.total_gw) * 100;
}

// total_gw is occasionally a few GW larger than the sum of the six source
// columns (see the migration comment) -- this is that gap. Returns 0 when
// it's not meaningfully above zero (<= 0.05 GW), so callers can treat 0 as
// "no unallocated slice to show" per spec.
export function unallocatedGW(row: InstalledCapacity): number {
  const sum = CAPACITY_SOURCE_KEYS.reduce((acc, key) => acc + row[key], 0);
  const gap = row.total_gw - sum;
  return gap > 0.05 ? gap : 0;
}
