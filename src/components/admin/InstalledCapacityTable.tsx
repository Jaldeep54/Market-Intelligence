"use client";

import { useState } from "react";
import Link from "next/link";
import type { InstalledCapacity } from "@/lib/types/database";
import { CAPACITY_SOURCE_KEYS, fyLabel } from "@/lib/data/installedCapacity";
import { deleteInstalledCapacityAction } from "@/lib/actions/installedCapacity";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";

function formatGW(value: number): string {
  return value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function sumOfSources(row: InstalledCapacity): number {
  return CAPACITY_SOURCE_KEYS.reduce((acc, key) => acc + row[key], 0);
}

export function InstalledCapacityTable({ rows }: { rows: InstalledCapacity[] }) {
  const [items, setItems] = useState(rows);

  if (items.length === 0) {
    return (
      <p className="text-sm text-muted">
        No years entered yet. Click &ldquo;Add Year&rdquo; to add the first one.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[1100px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <th className="px-3 py-3 font-medium">FY</th>
            <th className="px-3 py-3 font-medium">Est.?</th>
            <th className="px-3 py-3 font-medium">Total</th>
            <th className="px-3 py-3 font-medium">Thermal</th>
            <th className="px-3 py-3 font-medium">Large Hydro</th>
            <th className="px-3 py-3 font-medium">Nuclear</th>
            <th className="px-3 py-3 font-medium">Solar</th>
            <th className="px-3 py-3 font-medium">Wind</th>
            <th className="px-3 py-3 font-medium">Other RES</th>
            <th className="px-3 py-3 font-medium">Sum of Sources</th>
            <th className="px-3 py-3 font-medium">Gap</th>
            <th className="px-3 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => {
            const sum = sumOfSources(row);
            const gap = row.total_gw - sum;
            const gapIsNotable = Math.abs(gap) > 0.05;
            return (
              <tr key={row.id} className="border-b border-border align-top last:border-b-0">
                <td className="px-3 py-3 font-medium text-foreground">{fyLabel(row)}</td>
                <td className="px-3 py-3 text-muted">{row.is_estimate ? "Yes" : "No"}</td>
                <td className="px-3 py-3 font-semibold text-foreground">{formatGW(row.total_gw)}</td>
                <td className="px-3 py-3 text-muted">{formatGW(row.thermal_gw)}</td>
                <td className="px-3 py-3 text-muted">{formatGW(row.large_hydro_gw)}</td>
                <td className="px-3 py-3 text-muted">{formatGW(row.nuclear_gw)}</td>
                <td className="px-3 py-3 text-muted">{formatGW(row.solar_gw)}</td>
                <td className="px-3 py-3 text-muted">{formatGW(row.wind_gw)}</td>
                <td className="px-3 py-3 text-muted">{formatGW(row.other_res_gw)}</td>
                <td className="px-3 py-3 text-muted">{formatGW(sum)}</td>
                <td className="px-3 py-3">
                  <span
                    className={
                      gapIsNotable
                        ? "rounded-full bg-amber-500/10 px-2 py-0.5 font-medium text-amber-600"
                        : "text-muted"
                    }
                  >
                    {formatGW(gap)}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/installed-capacity/${row.id}`}
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      Edit
                    </Link>
                    <ConfirmDeleteButton
                      itemLabel={`FY ${row.fiscal_year}`}
                      action={deleteInstalledCapacityAction.bind(null, row.id)}
                      onConfirm={() => setItems((prev) => prev.filter((r) => r.id !== row.id))}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
