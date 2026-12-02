import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCellCapacities } from "@/lib/data/cellCapacity";
import { CellCapacityTable } from "@/components/admin/CellCapacityTable";

export default async function AdminCellCapacityPage() {
  const supabase = await createClient();
  const rows = await getCellCapacities(supabase);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Cell Capacity</h1>
          <p className="mt-1 text-sm text-muted">
            Manufacturer capacity by technology, shown on the public Cell Capacity tab. Per-technology and
            grand totals are calculated automatically from these entries.
          </p>
        </div>
        <Link
          href="/admin/cell-capacity/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
        >
          + Add Entry
        </Link>
      </div>

      <CellCapacityTable rows={rows} />
    </div>
  );
}
