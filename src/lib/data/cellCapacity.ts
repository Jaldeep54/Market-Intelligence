import type { SupabaseClient } from "@supabase/supabase-js";
import type { CellCapacity } from "@/lib/types/database";

export async function getCellCapacities(supabase: SupabaseClient): Promise<CellCapacity[]> {
  const { data, error } = await supabase
    .from("cell_capacities")
    .select("*")
    .order("technology", { ascending: true })
    .order("display_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CellCapacity[];
}

export async function getCellCapacityById(supabase: SupabaseClient, id: string): Promise<CellCapacity | null> {
  const { data, error } = await supabase.from("cell_capacities").select("*").eq("id", id).single();
  if (error) return null;
  return data as CellCapacity;
}

// Distinct technology names already in use, for the admin form's datalist --
// keeps new entries consistent with existing ones without a hard-coded enum.
export function getDistinctTechnologies(rows: CellCapacity[]): string[] {
  return Array.from(new Set(rows.map((r) => r.technology))).sort();
}

export interface TechnologyGroup {
  technology: string;
  rows: CellCapacity[];
  totalMw: number;
}

// Groups rows by technology (preserving each group's display_order) and
// computes the per-technology subtotal and the grand total from the
// normalized rows -- these are never stored, so they can't drift from the
// underlying data (see migration comment on cell_capacities).
export function groupCellCapacities(rows: CellCapacity[]): { groups: TechnologyGroup[]; grandTotalMw: number } {
  const byTechnology = new Map<string, CellCapacity[]>();
  for (const row of rows) {
    const list = byTechnology.get(row.technology) ?? [];
    list.push(row);
    byTechnology.set(row.technology, list);
  }

  const groups: TechnologyGroup[] = Array.from(byTechnology.entries()).map(([technology, techRows]) => ({
    technology,
    rows: techRows,
    totalMw: techRows.reduce((sum, r) => sum + r.capacity_mw, 0),
  }));

  const grandTotalMw = groups.reduce((sum, g) => sum + g.totalMw, 0);

  return { groups, grandTotalMw };
}

export interface ManufacturerShare {
  manufacturer: string;
  capacityMw: number;
}

// Aggregates capacity by manufacturer name across all technologies (the
// same manufacturer can run more than one cell technology), ranked largest
// first -- this is what the manufacturer-share chart plots.
export function aggregateByManufacturer(rows: CellCapacity[]): ManufacturerShare[] {
  const byManufacturer = new Map<string, number>();
  for (const row of rows) {
    byManufacturer.set(row.manufacturer, (byManufacturer.get(row.manufacturer) ?? 0) + row.capacity_mw);
  }
  return Array.from(byManufacturer.entries())
    .map(([manufacturer, capacityMw]) => ({ manufacturer, capacityMw }))
    .sort((a, b) => b.capacityMw - a.capacityMw);
}
