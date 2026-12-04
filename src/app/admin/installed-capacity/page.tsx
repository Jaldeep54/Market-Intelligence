import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getInstalledCapacities } from "@/lib/data/installedCapacity";
import { InstalledCapacityTable } from "@/components/admin/InstalledCapacityTable";

export default async function AdminInstalledCapacityPage() {
  const supabase = await createClient();
  const rows = await getInstalledCapacities(supabase);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Installed Capacity (Renewable Energy Trend)</h1>
          <p className="mt-1 text-sm text-muted">
            India&rsquo;s installed power capacity by fiscal year, shown on the public Renewable Energy Trend tab.
            Year-over-year changes, shares and the Gap column are calculated automatically.
          </p>
        </div>
        <Link
          href="/admin/installed-capacity/new"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
        >
          + Add Year
        </Link>
      </div>

      <InstalledCapacityTable rows={rows} />
    </div>
  );
}
