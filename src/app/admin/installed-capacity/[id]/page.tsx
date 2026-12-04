import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getInstalledCapacityById } from "@/lib/data/installedCapacity";
import { updateInstalledCapacityAction } from "@/lib/actions/installedCapacity";
import { InstalledCapacityForm } from "@/components/admin/InstalledCapacityForm";

export default async function EditInstalledCapacityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const entry = await getInstalledCapacityById(supabase, id);

  if (!entry) notFound();

  const boundAction = updateInstalledCapacityAction.bind(null, id);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-foreground">Edit FY {entry.fiscal_year}</h1>
      <InstalledCapacityForm action={boundAction} initial={entry} submitLabel="Save changes" />
    </div>
  );
}
