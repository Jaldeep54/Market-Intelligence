"use client";

import { useActionState } from "react";
import type { CellCapacity } from "@/lib/types/database";
import type { CellCapacityFormState } from "@/lib/actions/cellCapacity";

type Action = (state: CellCapacityFormState, formData: FormData) => Promise<CellCapacityFormState>;

export function CellCapacityForm({
  action,
  initial,
  existingTechnologies,
  submitLabel,
}: {
  action: Action;
  initial?: CellCapacity;
  existingTechnologies: string[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState<CellCapacityFormState, FormData>(action, {});

  return (
    <form action={formAction} className="max-w-xl space-y-5">
      <div>
        <label htmlFor="technology" className="mb-1 block text-sm font-medium text-foreground">
          Technology
        </label>
        <input
          id="technology"
          name="technology"
          required
          list="technology-options"
          defaultValue={initial?.technology}
          placeholder="e.g. TOPCon"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
        />
        <datalist id="technology-options">
          {existingTechnologies.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </div>

      <div>
        <label htmlFor="manufacturer" className="mb-1 block text-sm font-medium text-foreground">
          Manufacturer
        </label>
        <input
          id="manufacturer"
          name="manufacturer"
          required
          defaultValue={initial?.manufacturer}
          placeholder="e.g. Waaree Energies"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="capacity_mw" className="mb-1 block text-sm font-medium text-foreground">
            Capacity (MW)
          </label>
          <input
            id="capacity_mw"
            name="capacity_mw"
            type="number"
            min={0}
            step="0.001"
            required
            defaultValue={initial?.capacity_mw}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </div>

        <div>
          <label htmlFor="display_order" className="mb-1 block text-sm font-medium text-foreground">
            Display order <span className="text-xs font-normal text-muted">(within technology)</span>
          </label>
          <input
            id="display_order"
            name="display_order"
            type="number"
            defaultValue={initial?.display_order ?? 0}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </div>
      </div>

      {state.error && <p className="text-sm text-danger">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
