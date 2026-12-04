import { createInstalledCapacityAction } from "@/lib/actions/installedCapacity";
import { InstalledCapacityForm } from "@/components/admin/InstalledCapacityForm";

export default function NewInstalledCapacityPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-foreground">Add Year</h1>
      <InstalledCapacityForm action={createInstalledCapacityAction} submitLabel="Add year" />
    </div>
  );
}
