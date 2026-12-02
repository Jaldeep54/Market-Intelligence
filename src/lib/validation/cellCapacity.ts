import { z } from "zod";

export const cellCapacitySchema = z.object({
  technology: z.string().trim().min(1, "Technology is required").max(100),
  manufacturer: z.string().trim().min(1, "Manufacturer is required").max(200),
  capacity_mw: z.coerce.number().min(0, "Capacity must be 0 or greater"),
  display_order: z.coerce.number().int().default(0),
});

export type CellCapacityInput = z.infer<typeof cellCapacitySchema>;
