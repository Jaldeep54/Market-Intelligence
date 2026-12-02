import { createClient } from "@/lib/supabase/server";
import { getCellCapacities, getDistinctTechnologies } from "@/lib/data/cellCapacity";
import { createCellCapacityAction } from "@/lib/actions/cellCapacity";
import { CellCapacityForm } from "@/components/admin/CellCapacityForm";

export default async function NewCellCapacityPage() {
  const supabase = await createClient();
  const rows = await getCellCapacities(supabase);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-foreground">Add Cell Capacity Entry</h1>
      <CellCapacityForm
        action={createCellCapacityAction}
        existingTechnologies={getDistinctTechnologies(rows)}
        submitLabel="Add entry"
      />
    </div>
  );
}
