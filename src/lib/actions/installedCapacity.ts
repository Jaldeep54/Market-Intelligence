"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { installedCapacitySchema, sortOrderFromFiscalYear } from "@/lib/validation/installedCapacity";

export interface InstalledCapacityFormState {
  error?: string;
}

function readInstalledCapacityForm(formData: FormData) {
  return installedCapacitySchema.safeParse({
    fiscal_year: String(formData.get("fiscal_year") ?? ""),
    is_estimate: formData.get("is_estimate") === "on",
    total_gw: String(formData.get("total_gw") ?? ""),
    thermal_gw: String(formData.get("thermal_gw") ?? ""),
    large_hydro_gw: String(formData.get("large_hydro_gw") ?? ""),
    nuclear_gw: String(formData.get("nuclear_gw") ?? ""),
    solar_gw: String(formData.get("solar_gw") ?? ""),
    wind_gw: String(formData.get("wind_gw") ?? ""),
    other_res_gw: String(formData.get("other_res_gw") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });
}

function revalidateInstalledCapacity() {
  revalidatePath("/admin/installed-capacity");
  revalidatePath("/renewable-energy-trend");
}

export async function createInstalledCapacityAction(
  _prevState: InstalledCapacityFormState,
  formData: FormData
): Promise<InstalledCapacityFormState> {
  const parsed = readInstalledCapacityForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("installed_capacity").insert({
    fiscal_year: parsed.data.fiscal_year,
    sort_order: sortOrderFromFiscalYear(parsed.data.fiscal_year),
    is_estimate: parsed.data.is_estimate,
    total_gw: parsed.data.total_gw,
    thermal_gw: parsed.data.thermal_gw,
    large_hydro_gw: parsed.data.large_hydro_gw,
    nuclear_gw: parsed.data.nuclear_gw,
    solar_gw: parsed.data.solar_gw,
    wind_gw: parsed.data.wind_gw,
    other_res_gw: parsed.data.other_res_gw,
    notes: parsed.data.notes || null,
  });

  if (error) {
    return {
      error: error.code === "23505" ? `FY ${parsed.data.fiscal_year} already exists.` : error.message,
    };
  }

  revalidateInstalledCapacity();
  redirect("/admin/installed-capacity");
}

export async function updateInstalledCapacityAction(
  id: string,
  _prevState: InstalledCapacityFormState,
  formData: FormData
): Promise<InstalledCapacityFormState> {
  const parsed = readInstalledCapacityForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("installed_capacity")
    .update({
      fiscal_year: parsed.data.fiscal_year,
      sort_order: sortOrderFromFiscalYear(parsed.data.fiscal_year),
      is_estimate: parsed.data.is_estimate,
      total_gw: parsed.data.total_gw,
      thermal_gw: parsed.data.thermal_gw,
      large_hydro_gw: parsed.data.large_hydro_gw,
      nuclear_gw: parsed.data.nuclear_gw,
      solar_gw: parsed.data.solar_gw,
      wind_gw: parsed.data.wind_gw,
      other_res_gw: parsed.data.other_res_gw,
      notes: parsed.data.notes || null,
    })
    .eq("id", id);

  if (error) {
    return {
      error: error.code === "23505" ? `FY ${parsed.data.fiscal_year} already exists.` : error.message,
    };
  }

  revalidateInstalledCapacity();
  redirect("/admin/installed-capacity");
}

export async function deleteInstalledCapacityAction(id: string) {
  const supabase = await createClient();
  await supabase.from("installed_capacity").delete().eq("id", id);
  revalidateInstalledCapacity();
}
