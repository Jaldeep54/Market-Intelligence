"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cellCapacitySchema } from "@/lib/validation/cellCapacity";

export interface CellCapacityFormState {
  error?: string;
}

function readCellCapacityForm(formData: FormData) {
  return cellCapacitySchema.safeParse({
    technology: String(formData.get("technology") ?? ""),
    manufacturer: String(formData.get("manufacturer") ?? ""),
    capacity_mw: String(formData.get("capacity_mw") ?? ""),
    display_order: String(formData.get("display_order") ?? "0"),
  });
}

export async function createCellCapacityAction(
  _prevState: CellCapacityFormState,
  formData: FormData
): Promise<CellCapacityFormState> {
  const parsed = readCellCapacityForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("cell_capacities").insert({
    technology: parsed.data.technology,
    manufacturer: parsed.data.manufacturer,
    capacity_mw: parsed.data.capacity_mw,
    display_order: parsed.data.display_order,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/cell-capacity");
  revalidatePath("/cell-capacity");
  redirect("/admin/cell-capacity");
}

export async function updateCellCapacityAction(
  id: string,
  _prevState: CellCapacityFormState,
  formData: FormData
): Promise<CellCapacityFormState> {
  const parsed = readCellCapacityForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("cell_capacities")
    .update({
      technology: parsed.data.technology,
      manufacturer: parsed.data.manufacturer,
      capacity_mw: parsed.data.capacity_mw,
      display_order: parsed.data.display_order,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/cell-capacity");
  revalidatePath("/cell-capacity");
  redirect("/admin/cell-capacity");
}

export async function deleteCellCapacityAction(id: string) {
  const supabase = await createClient();
  await supabase.from("cell_capacities").delete().eq("id", id);
  revalidatePath("/admin/cell-capacity");
  revalidatePath("/cell-capacity");
}
