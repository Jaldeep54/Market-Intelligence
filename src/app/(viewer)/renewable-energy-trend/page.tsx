import { createClient } from "@/lib/supabase/server";
import { getInstalledCapacities } from "@/lib/data/installedCapacity";
import { RenewableEnergyTrendDashboard } from "@/components/viewer/RenewableEnergyTrendDashboard";

export default async function RenewableEnergyTrendPage() {
  const supabase = await createClient();

  let rows;
  try {
    rows = await getInstalledCapacities(supabase);
  } catch {
    return (
      <main className="flex flex-1 flex-col gap-8 overflow-y-auto p-4 sm:p-6">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Renewable Energy Trend</h1>
        </div>
        <p className="text-sm text-danger">
          Something went wrong loading installed capacity data. Please try again shortly.
        </p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-8 overflow-y-auto p-4 sm:p-6">
      <div>
        <h1 className="text-lg font-semibold text-foreground">Renewable Energy Trend</h1>
        <p className="mt-1 text-sm text-muted">India&rsquo;s installed power capacity by fiscal year (FY, ending 31 March), in GW.</p>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted">No installed capacity data yet -- add it from the admin panel.</p>
      ) : (
        <RenewableEnergyTrendDashboard rows={rows} />
      )}
    </main>
  );
}
