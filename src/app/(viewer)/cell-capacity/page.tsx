import { createClient } from "@/lib/supabase/server";
import { aggregateByManufacturer, getCellCapacities, groupCellCapacities } from "@/lib/data/cellCapacity";
import { TechnologyShareChart } from "@/components/viewer/TechnologyShareChart";
import { ManufacturerShareChart } from "@/components/viewer/ManufacturerShareChart";
import { CellCapacityTable } from "@/components/viewer/CellCapacityTable";

export default async function CellCapacityPage() {
  const supabase = await createClient();
  const rows = await getCellCapacities(supabase);

  const { groups } = groupCellCapacities(rows);
  const technologyShares = groups.map((g) => ({ technology: g.technology, capacityMw: g.totalMw }));
  const manufacturerShares = aggregateByManufacturer(rows);

  return (
    <main className="flex flex-1 flex-col gap-8 overflow-y-auto p-4 sm:p-6">
      <div>
        <h1 className="text-lg font-semibold text-foreground">Cell Capacity</h1>
        <p className="mt-1 text-sm text-muted">
          Existing solar cell manufacturing capacity by technology and manufacturer, as per the ALMM list.
        </p>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted">No capacity data yet.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-border bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-foreground">Share by Technology</h2>
              <TechnologyShareChart data={technologyShares} />
            </section>

            <section className="rounded-xl border border-border bg-surface p-4">
              <h2 className="mb-3 text-sm font-medium text-foreground">Share by Manufacturer</h2>
              <ManufacturerShareChart data={manufacturerShares} />
            </section>
          </div>

          <section>
            <h2 className="mb-3 text-sm font-medium text-foreground">Capacity Detail</h2>
            <CellCapacityTable rows={rows} />
          </section>
        </>
      )}
    </main>
  );
}
