import { Fragment } from "react";
import Link from "next/link";
import type { CellCapacity } from "@/lib/types/database";
import { groupCellCapacities } from "@/lib/data/cellCapacity";
import { deleteCellCapacityAction } from "@/lib/actions/cellCapacity";
import { ConfirmDeleteButton } from "@/components/admin/ConfirmDeleteButton";

function formatMw(value: number): string {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 3 });
}

export function CellCapacityTable({ rows }: { rows: CellCapacity[] }) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted">
        No cell capacity entries yet. Click &ldquo;Add Entry&rdquo; to add the first one.
      </p>
    );
  }

  const { groups, grandTotalMw } = groupCellCapacities(rows);

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <th className="px-4 py-3 font-medium">Technology</th>
            <th className="px-4 py-3 font-medium">Manufacturer</th>
            <th className="px-4 py-3 font-medium">Capacity (MW)</th>
            <th className="px-4 py-3 font-medium">Capacity (GW)</th>
            <th className="px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <Fragment key={group.technology}>
              {group.rows.map((row) => (
                <tr key={row.id} className="border-b border-border align-top">
                  <td className="px-4 py-3 text-muted">{row.technology}</td>
                  <td className="px-4 py-3 font-medium text-foreground">{row.manufacturer}</td>
                  <td className="px-4 py-3 text-muted">{formatMw(row.capacity_mw)}</td>
                  <td className="px-4 py-3 text-muted">{formatMw(row.capacity_mw / 1000)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/cell-capacity/${row.id}`}
                        className="text-xs font-medium text-accent hover:underline"
                      >
                        Edit
                      </Link>
                      <ConfirmDeleteButton
                        itemLabel={`${row.manufacturer} (${row.technology})`}
                        action={deleteCellCapacityAction.bind(null, row.id)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="border-b border-border bg-surface/60">
                <td className="px-4 py-3" />
                <td className="px-4 py-3 font-semibold text-foreground">{group.technology} TOTAL</td>
                <td className="px-4 py-3 font-semibold text-foreground">{formatMw(group.totalMw)}</td>
                <td className="px-4 py-3 font-semibold text-foreground">{formatMw(group.totalMw / 1000)}</td>
                <td className="px-4 py-3" />
              </tr>
            </Fragment>
          ))}
          <tr className="bg-accent/10">
            <td className="px-4 py-3" />
            <td className="px-4 py-3 font-semibold text-foreground">GRAND TOTAL</td>
            <td className="px-4 py-3 font-semibold text-foreground">{formatMw(grandTotalMw)}</td>
            <td className="px-4 py-3 font-semibold text-foreground">{formatMw(grandTotalMw / 1000)}</td>
            <td className="px-4 py-3" />
          </tr>
        </tbody>
      </table>
    </div>
  );
}
