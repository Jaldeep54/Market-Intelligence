"use client";

import { useActionState, useRef } from "react";
import type { InstalledCapacity } from "@/lib/types/database";
import type { InstalledCapacityFormState } from "@/lib/actions/installedCapacity";

type Action = (state: InstalledCapacityFormState, formData: FormData) => Promise<InstalledCapacityFormState>;

const SOURCE_FIELDS: { name: keyof InstalledCapacity; label: string }[] = [
  { name: "thermal_gw", label: "Thermal (GW)" },
  { name: "large_hydro_gw", label: "Large Hydro (GW)" },
  { name: "nuclear_gw", label: "Nuclear (GW)" },
  { name: "solar_gw", label: "Solar (GW)" },
  { name: "wind_gw", label: "Wind (GW)" },
  { name: "other_res_gw", label: "Other RES (GW)" },
];

function numberInputProps() {
  return { type: "number" as const, min: 0, step: "0.01", required: true };
}

export function InstalledCapacityForm({
  action,
  initial,
  submitLabel,
}: {
  action: Action;
  initial?: InstalledCapacity;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState<InstalledCapacityFormState, FormData>(action, {});
  const totalRef = useRef<HTMLInputElement>(null);
  const sourceRefs = useRef<Record<string, HTMLInputElement | null>>({});

  function setTotalFromSources() {
    const sum = SOURCE_FIELDS.reduce((acc, f) => {
      const el = sourceRefs.current[f.name];
      const value = el ? Number(el.value) : 0;
      return acc + (Number.isFinite(value) ? value : 0);
    }, 0);
    if (totalRef.current) totalRef.current.value = sum.toFixed(2);
  }

  return (
    <form action={formAction} className="max-w-2xl space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fiscal_year" className="mb-1 block text-sm font-medium text-foreground">
            Fiscal Year
          </label>
          <input
            id="fiscal_year"
            name="fiscal_year"
            required
            defaultValue={initial?.fiscal_year}
            placeholder="e.g. 2026-27"
            pattern="\d{4}-\d{2}"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
          <p className="mt-1 text-xs text-muted">Format YYYY-YY, ending 31 March (e.g. 2026-27).</p>
        </div>

        <label className="flex items-center gap-2 self-end pb-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            name="is_estimate"
            defaultChecked={initial?.is_estimate ?? false}
            className="h-4 w-4 rounded border-border accent-accent"
          />
          Estimate / projection (not yet final)
        </label>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label htmlFor="total_gw" className="block text-sm font-medium text-foreground">
            Total (GW)
          </label>
          <button
            type="button"
            onClick={setTotalFromSources}
            className="text-xs font-medium text-accent hover:underline"
          >
            Set Total = sum of sources
          </button>
        </div>
        <input
          id="total_gw"
          name="total_gw"
          ref={totalRef}
          defaultValue={initial?.total_gw}
          {...numberInputProps()}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
        />
        <p className="mt-1 text-xs text-muted">
          Can be a few GW larger than the sum of the six sources below (shown as &ldquo;Unallocated&rdquo; on the
          public tab) -- that reflects the source data and is not an error.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {SOURCE_FIELDS.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="mb-1 block text-sm font-medium text-foreground">
              {f.label}
            </label>
            <input
              id={f.name}
              name={f.name}
              ref={(el) => {
                sourceRefs.current[f.name] = el;
              }}
              defaultValue={initial?.[f.name] as number | undefined}
              {...numberInputProps()}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="notes" className="mb-1 block text-sm font-medium text-foreground">
          Notes <span className="text-xs font-normal text-muted">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={initial?.notes ?? ""}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-1 focus:ring-accent"
        />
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
