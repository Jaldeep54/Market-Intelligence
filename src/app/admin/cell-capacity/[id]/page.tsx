import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCellCapacities, getCellCapacityById, getDistinctTechnologies } from "@/lib/data/cellCapacity";
import { updateCellCapacityAction } from "@/lib/actions/cellCapacity";
import { CellCapacityForm } from "@/components/admin/CellCapacityForm";

export default async function EditCellCapacityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const [entry, rows] = await Promise.all([getCellCapacityById(supabase, id), getCellCapacities(supabase)]);

  if (!entry) notFound();

  const boundAction = updateCellCapacityAction.bind(null, id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-foreground">Edit Cell Capacity Entry</h1>
      <CellCapacityForm
        action={boundAction}
        initial={entry}
        existingTechnologies={getDistinctTechnologies(rows)}
        submitLabel="Save changes"
      />
    </div>
  );
}
