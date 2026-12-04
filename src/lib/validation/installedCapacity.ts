import { z } from "zod";

const FY_FORMAT = /^\d{4}-\d{2}$/;

function isConsecutiveFY(value: string): boolean {
  if (!FY_FORMAT.test(value)) return false;
  const firstYear = Number(value.slice(0, 4));
  const secondYearDigits = Number(value.slice(5, 7));
  const expected = (firstYear + 1) % 100;
  return secondYearDigits === expected;
}

const gwField = (label: string) =>
  z.coerce
    .number()
    .min(0, `${label} must be 0 or greater`)
    .refine((v) => Math.round(v * 100) === v * 100, `${label} can have at most 2 decimal places`);

export const installedCapacitySchema = z.object({
  fiscal_year: z
    .string()
    .trim()
    .regex(FY_FORMAT, "FY must be in the format YYYY-YY, e.g. 2026-27")
    .refine(isConsecutiveFY, "The second year must be one more than the first, e.g. 2026-27"),
  is_estimate: z.boolean(),
  total_gw: gwField("Total"),
  thermal_gw: gwField("Thermal"),
  large_hydro_gw: gwField("Large Hydro"),
  nuclear_gw: gwField("Nuclear"),
  solar_gw: gwField("Solar"),
  wind_gw: gwField("Wind"),
  other_res_gw: gwField("Other RES"),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type InstalledCapacityInput = z.infer<typeof installedCapacitySchema>;

// Derives sort_order from the FY's first year so chronological order is
// automatic -- never user-editable (see the admin form).
export function sortOrderFromFiscalYear(fiscalYear: string): number {
  return Number(fiscalYear.slice(0, 4));
}
